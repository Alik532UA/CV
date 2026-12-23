// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import worker, { RateLimiter } from "../worker/index";
import { emptyRateState, takeSlot } from "../worker/rateLimit";
import { trimHistory } from "./lib/services/aiPrompt";

/**
 * Проксі під тестом цілком: запит відвідувача на вході, відповідь на виході.
 * Модель — біндінг `AI`, тож «чи питали модель» видно за його викликами.
 */
const SITE = "https://alikcv.pp.ua";
const JOB = "Шукаємо Automation QA Engineer з досвідом Playwright. ".repeat(4);
let visitor = 0;

function setup(env: Record<string, unknown> = {}) {
	const run = vi.fn<(model: string, input: unknown) => Promise<unknown>>(async () => ({
		response: JSON.stringify({ matchPercentage: 70, summary: "ok" })
	}));
	const ip = `10.0.0.${++visitor}`;
	const post = (body: unknown, origin = SITE) =>
		worker.fetch(
			new Request("https://proxy.test/", {
				method: "POST",
				headers: { Origin: origin, "CF-Connecting-IP": ip },
				body: JSON.stringify(body)
			}),
			{ AI: { run }, ...env }
		);
	return { run, post };
}

function pageAnswers(answer: () => Response) {
	const fetched = vi.fn(async () => answer());
	vi.stubGlobal("fetch", fetched);
	return fetched;
}

afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

describe("вакансія за посиланням", () => {
	const html = (text: string, type = "text/html") =>
		new Response(`<html><script>x</script><p>${text}</p></html>`, {
			headers: { "Content-Type": type }
		});

	it.each([
		["403", () => new Response("no", { status: 403 })],
		["порожня заглушка", () => html("Enable JavaScript")],
		["PDF", () => html(JOB, "application/pdf")],
		[
			"мережа впала",
			() => {
				throw new TypeError("failed");
			}
		]
	])("не прочиталась (%s) — модель не питаємо", async (_name, answer) => {
		pageAnswers(answer);
		const { run, post } = setup();
		const res = await post({ input: "https://jobs.example/1" });

		expect(await res.json()).toMatchObject({ ok: false, code: "job-unreadable" });
		expect(run).not.toHaveBeenCalled();
	});

	it("прочиталась — модель отримує її текст", async () => {
		pageAnswers(() => html(JOB));
		const { run, post } = setup();
		const res = await post({ input: "https://jobs.example/1" });

		expect(res.status).toBe(200);
		expect(JSON.stringify(run.mock.calls[0]?.[1])).toContain("Playwright");
	});

	it("завелика сторінка не читається цілком", async () => {
		let sent = 0;
		const endless = new ReadableStream<Uint8Array>({
			pull(controller) {
				sent++;
				controller.enqueue(new TextEncoder().encode("слово ".repeat(20_000)));
			}
		});
		pageAnswers(() => new Response(endless, { headers: { "Content-Type": "text/html" } }));
		const { post } = setup();
		expect((await post({ input: "https://jobs.example/big" })).status).toBe(200);
		expect(sent).toBeLessThan(20);
	});

	it("інша схема, ніж http(s), не відкривається", async () => {
		const fetched = pageAnswers(() => html(JOB));
		const { post } = setup();
		const res = await post({ input: "ftp://jobs.example/1" });
		expect(await res.json()).toMatchObject({ code: "job-unreadable" });
		expect(fetched).not.toHaveBeenCalled();
	});

	it("текст, у якому є посилання, лишається текстом", async () => {
		const fetched = pageAnswers(() => new Response("", { status: 403 }));
		const { run, post } = setup();
		const res = await post({ input: `https://jobs.example/1 ${JOB}` });
		expect(res.status).toBe(200);
		expect(fetched).not.toHaveBeenCalled();
		expect(run).toHaveBeenCalled();
	});
});

describe("історія розмови", () => {
	const talk = (count: number, size = 10) =>
		Array.from({ length: count }, (_, i) => ({
			role: i % 2 ? ("user" as const) : ("model" as const),
			content: `${i}`.padEnd(size, ".")
		}));
	const alternates = (history: { role: string }[]) =>
		history.every((m, i) => m.role === (i % 2 ? "model" : "user"));

	it("довга вакансія не витісняє останніх реплік", () => {
		const job = { role: "user" as const, content: "в".repeat(20_000) };
		const last = talk(4, 2_500);
		const kept = trimHistory([job, ...last], 20, 24_000);

		expect(kept.slice(1)).toEqual(last);
		expect(kept[0]?.content.length).toBe(14_000);
	});

	it("коротка розмова не змінюється", () => {
		const history = [{ role: "user" as const, content: "вакансія" }, ...talk(3)];
		expect(trimHistory(history, 20, 24_000)).toEqual(history);
	});

	it("зайве відкидається після вакансії, а ролі чергуються", () => {
		const history = [{ role: "user" as const, content: "вакансія" }, ...talk(41)];
		for (const max of [19, 20]) {
			const kept = trimHistory(history, max, 24_000);
			expect(kept[0]?.content).toBe("вакансія");
			expect(kept.at(-1)).toEqual(history.at(-1));
			expect(kept.length).toBeLessThanOrEqual(max);
			expect(alternates(kept)).toBe(true);
		}
	});

	it("повторена після збою репліка лишається одна", () => {
		const user = (content: string) => ({ role: "user" as const, content });
		const model = (content: string) => ({ role: "model" as const, content });
		const kept = trimHistory(
			[user("вакансія"), model("аналіз"), user("досвід?"), user("досвід?"), model("так")],
			20,
			24_000
		);
		expect(kept.map((m) => m.content)).toEqual(["вакансія", "аналіз", "досвід?", "так"]);
	});
});

describe("хто може користуватися проксі", () => {
	it("localhost — лише зі змінною оточення", async () => {
		const { run, post } = setup();
		expect((await post({ input: JOB }, "http://localhost:5173")).status).toBe(403);
		expect(run).not.toHaveBeenCalled();

		const dev = setup({ ALLOW_LOCALHOST: "1" });
		expect((await dev.post({ input: JOB }, "http://localhost:5199")).status).toBe(200);
		expect((await dev.post({ input: JOB }, "https://localhost.evil.test")).status).toBe(403);
	});
});

describe("ліміти", () => {
	const limits = { perMinute: 2, perDay: 3, total: 4 };
	const MINUTE = 60_000;

	it("хвилинний, денний і спільний рахуються окремо", () => {
		const state = emptyRateState();
		const at = (ip: string, now: number) => {
			const verdict = takeSlot(state, ip, limits, now);
			return verdict.ok ? "ok" : verdict.scope;
		};
		expect([at("a", 0), at("a", 1), at("a", 2)]).toEqual(["ok", "ok", "minute"]);
		expect([at("a", MINUTE), at("a", MINUTE + 1)]).toEqual(["ok", "day"]);
		expect([at("b", MINUTE), at("c", MINUTE)]).toEqual(["ok", "global"]);
		expect(at("c", 86_400_000)).toBe("ok");
		expect(Object.keys(state.byIp), "адреси минулої доби прибрано").toEqual(["b", "c"]);
	});

	it("переживають перезапуск примірника воркера", async () => {
		const saved = new Map<string, string>();
		const storage = {
			get: async (key: string) => JSON.parse(saved.get(key) ?? "null") ?? undefined,
			put: async (key: string, value: unknown) => void saved.set(key, JSON.stringify(value)),
			setAlarm: async () => {},
			deleteAll: async () => saved.clear()
		};
		// Новий об'єкт на КОЖЕН запит: у пам'яті не лишається нічого.
		const RATE_LIMITER = {
			idFromName: (name: string) => name,
			get: () => ({
				fetch: (url: string, init: RequestInit) =>
					new RateLimiter({ storage } as never).fetch(new Request(url, init))
			})
		};
		const { post } = setup({ RATE_LIMITER, RATE_PER_MINUTE: "2" });
		const statuses = [];
		for (let i = 0; i < 3; i++) statuses.push((await post({ input: JOB })).status);
		expect(statuses).toEqual([200, 200, 429]);
	});

	it("лічильник недоступний — рахуємо в пам'яті, а не пускаємо всіх", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		const RATE_LIMITER = {
			idFromName: () => "",
			get: () => ({ fetch: () => Promise.reject(new Error("down")) })
		};
		const { post } = setup({ RATE_LIMITER, RATE_PER_MINUTE: "1" });
		expect((await post({ input: JOB })).status).toBe(200);
		expect((await post({ input: JOB })).status).toBe(429);
	});
});
