/**
 * Ліміти запитів — в ОДНОМУ місці на всі примірники воркера.
 *
 * Доти лічильники жили в пам'яті примірника: Cloudflare тримає їх кілька й
 * перезапускає коли схоче, тож «300 на добу» означало «300 на кожен, до
 * перезапуску». Durable Object один на весь світ і пам'ятає після перезапуску.
 * Rate Limiting binding сюди не підійшов: він рахує лише за 10 або 60 секунд.
 */

export interface RateLimits {
	perMinute: number;
	perDay: number;
	/** Сумарно на добу з усіх адрес. */
	total: number;
}

export interface RateVerdict {
	ok: boolean;
	scope?: "minute" | "day" | "global";
	message?: string;
	retryAfterSeconds?: number;
}

interface Bucket {
	minuteReset: number;
	minuteCount: number;
	dayReset: number;
	dayCount: number;
}

export interface RateState {
	dayReset: number;
	dayCount: number;
	byIp: Record<string, Bucket>;
}

export const emptyRateState = (): RateState => ({ dayReset: 0, dayCount: 0, byIp: {} });

const MINUTE = 60_000;
const DAY = 86_400_000;

/**
 * Зайняти місце в лімітах; змінює `state`. Адреса потрапляє у стан лише разом із
 * дозволеним запитом, тому їх там не більше, ніж `total` за дві доби.
 */
export function takeSlot(
	state: RateState,
	ip: string,
	limits: RateLimits,
	now: number
): RateVerdict {
	const refuse = (scope: RateVerdict["scope"], message: string, until: number): RateVerdict => ({
		ok: false,
		scope,
		message,
		retryAfterSeconds: Math.ceil((until - now) / 1000)
	});

	if (now >= state.dayReset) {
		state.dayReset = now + DAY;
		state.dayCount = 0;
	}
	for (const [key, old] of Object.entries(state.byIp)) {
		if (now >= old.dayReset) delete state.byIp[key];
	}
	if (state.dayCount >= limits.total) {
		return refuse("global", "global daily quota spent", state.dayReset);
	}

	const bucket = state.byIp[ip] ?? {
		minuteReset: 0,
		minuteCount: 0,
		dayReset: now + DAY,
		dayCount: 0
	};
	if (now >= bucket.minuteReset) {
		bucket.minuteReset = now + MINUTE;
		bucket.minuteCount = 0;
	}
	if (bucket.dayCount >= limits.perDay) {
		return refuse("day", "per-IP daily quota spent", bucket.dayReset);
	}
	if (bucket.minuteCount >= limits.perMinute) {
		return refuse("minute", "per-minute quota spent", bucket.minuteReset);
	}

	bucket.minuteCount++;
	bucket.dayCount++;
	state.dayCount++;
	state.byIp[ip] = bucket;
	return { ok: true };
}

/** Те з Durable Objects, що тут потрібне; цілих типів Workers у проєкті немає. */
export interface RateLimiterNamespace {
	idFromName(name: string): unknown;
	get(id: unknown): { fetch(url: string, init: RequestInit): Promise<Response> };
}

interface ObjectStorage {
	get<T>(key: string): Promise<T | undefined>;
	put(key: string, value: unknown): Promise<void>;
	setAlarm(time: number): Promise<void>;
	deleteAll(): Promise<void>;
}

const STATE_KEY = "rate";

/**
 * Сам об'єкт. Поки він чекає на `storage`, наступний запит до нього не
 * починається, тож «прочитати → порахувати → записати» нічиєї спроби не губить.
 */
export class RateLimiter {
	readonly #storage: ObjectStorage;

	constructor(ctx: { storage: ObjectStorage }) {
		this.#storage = ctx.storage;
	}

	async fetch(request: Request): Promise<Response> {
		const { ip, limits } = (await request.json()) as { ip: string; limits: RateLimits };
		const now = Date.now();
		const state = (await this.#storage.get<RateState>(STATE_KEY)) ?? emptyRateState();
		const verdict = takeSlot(state, ip, limits, now);
		if (verdict.ok) {
			await this.#storage.put(STATE_KEY, state);
			// Адреси відвідувачів не лежать довше, ніж діють самі ліміти.
			await this.#storage.setAlarm(now + DAY);
		}
		return Response.json(verdict);
	}

	async alarm(): Promise<void> {
		await this.#storage.deleteAll();
	}
}

/** Запасний лічильник: краще неточний ліміт, ніж жодного або мовчазний чат. */
const localState = emptyRateState();

export async function checkRateLimit(
	namespace: RateLimiterNamespace | undefined,
	ip: string,
	limits: RateLimits
): Promise<RateVerdict> {
	if (namespace) {
		try {
			const limiter = namespace.get(namespace.idFromName("all"));
			const res = await limiter.fetch("https://rate-limiter/", {
				method: "POST",
				body: JSON.stringify({ ip, limits })
			});
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			return (await res.json()) as RateVerdict;
		} catch (err) {
			console.error(`[proxy] rate limiter is unavailable, counting locally: ${err}`);
		}
	}
	return takeSlot(localState, ip, limits, Date.now());
}
