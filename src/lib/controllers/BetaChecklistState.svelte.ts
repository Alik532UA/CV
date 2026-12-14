import { storage } from "#lib/services/storage.ts";
import { ALL_CHECKS, BETA_TABS, type BetaCheck } from "#lib/data/betaChecklist.ts";

/**
 * Прогрес ручної перевірки (BETA-CHECKLIST-v8 § 3, § 6).
 *
 * ЧОТИРИ СТАНИ, А НЕ ДВА (§ 3.2). Середній — `weird`, «працює, але дивно» — і
 * він найдорожчий: бінарне «так/ні» округляє його до «так», а саме там живуть
 * дефекти, які потім знаходить користувач.
 *
 * ПОЗНАЧКА НЕСЕ ВЕРСІЮ ЗБІРКИ (§ 3.1, BETA-VERSION-STAMP). Без цього список
 * поступово перетворюється на звіт про минуле, який читають як звіт про
 * теперішнє: галочка «працює» з-перед сорока комітів виглядає точно так само,
 * як сьогоднішня. Позначка з іншої версії не зникає — вона все ще щось
 * означає, — але не рахується в поступі й підписана на сторінці.
 *
 * ВІДПОВІДІ ЛИШАЮТЬСЯ В БРАУЗЕРІ (§ 6.1). Збирати на сервер означало б таблицю,
 * правила доступу до неї й чужі імена в ній — заради даних, яких поки ніхто не
 * читає. Рішення дешево скасувати: агрегація доклеюється пізніше, не
 * переписуючи сторінку.
 *
 * Запис іде НАСКРІЗНИЙ — у мутаторі, а не в `$effect` (SVELTE-CORE-v8 § 1.9):
 * це module-level синглтон, у його конструкторі `$effect` кинув би
 * `effect_orphan`.
 */

export type Vote = "ok" | "fail" | "unclear" | "skip";

export interface Mark {
	vote: Vote;
	/** Версія застосунку, на якій поставили. */
	version: string;
}

/** Ключ усередині сховища — активний префікс середовища додає фасад. */
const STORAGE_KEY = "betaChecklist";

const VOTES: readonly Vote[] = ["ok", "fail", "unclear", "skip"];

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Зіпсоване або чуже значення дорівнює відсутньому. Ключ живе в спільному
 * `localStorage` шести застосунків, і будь-що з нього — недовірений ввід.
 * Заразом відсіюються `id`, яких у чеклисті вже немає: пункт видалили, а
 * позначка лишилася б рахуватися в поступі.
 */
function readMarks(): Record<string, Mark> {
	const raw = storage.getJSON(STORAGE_KEY, isRecord);
	if (!raw) return {};

	const known = new Set(ALL_CHECKS.map((c) => c.id));
	const out: Record<string, Mark> = {};
	for (const [id, value] of Object.entries(raw)) {
		if (!known.has(id)) continue;
		if (typeof value === "object" && value !== null) {
			const m = value as Record<string, unknown>;
			const vote = m.vote === "weird" ? "unclear" : m.vote;
			if (VOTES.includes(vote as Vote) && typeof m.version === "string") {
				out[id] = { vote: vote as Vote, version: m.version };
			}
		}
	}
	return out;
}

class BetaChecklistState {
	marks = $state<Record<string, Mark>>({});
	/** Текст звіту, показаний у полі, коли буфер обміну відмовив (§ 6.2). */
	reportFallback = $state("");

	/**
	 * Чи зведена кнопка стирання (§ 6.3, `BETA-CLEAR-TWO-STEP`).
	 *
	 * «Стерти» — ЄДИНА незворотна дія на сторінці, і стоїть вона в тому самому
	 * рядку, що й «Скопіювати звіт», до якого тягнуться щоразу. Ціна помилки
	 * несиметрична: година роботи проти одного зайвого кліка.
	 *
	 * Не `confirm()`: нативний діалог блокує потік, не перекладається, виглядає
	 * чужим у будь-якій темі й у headless вимагає окремого обробника, тобто
	 * ускладнює e2e § 5.7 на рівному місці.
	 */
	clearArmed = $state(false);

	/** Позначено на ЦІЙ версії — саме це й означає «пройдено». */
	done = $derived(
		Object.values(this.marks).filter((m) => m.version === __APP_VERSION__).length
	);

	/** Позначки з інших версій: у поступ не рахуються, але показуються окремо. */
	staleCount = $derived(
		Object.values(this.marks).filter((m) => m.version !== __APP_VERSION__).length
	);

	total = ALL_CHECKS.length;

	/** Викликає сторінка після монтування: сховище на сервері недоступне. */
	load() {
		this.marks = readMarks();
	}

	markOf(id: string): Mark | undefined {
		return this.marks[id];
	}

	/** Позначка з іншої версії: показується, але не рахується (§ 3.1). */
	isStale(id: string): boolean {
		const mark = this.marks[id];
		return mark !== undefined && mark.version !== __APP_VERSION__;
	}

	/** Повторне натискання того самого стану знімає позначку. */
	vote(id: string, vote: Vote) {
		const current = this.marks[id];
		const next = { ...this.marks };
		if (current?.vote === vote && current.version === __APP_VERSION__) {
			delete next[id];
		} else {
			next[id] = { vote, version: __APP_VERSION__ };
		}
		this.marks = next;
		storage.setJSON(STORAGE_KEY, next);
	}

	/**
	 * Поступ ОКРЕМОЇ вкладки (§ 8.1, `BETA-TAB-PROGRESS`).
	 *
	 * Загальне «14 / 37» не відповідає на єдине питання, яке тестувальник собі
	 * ставить: чи закінчена ЦЯ вкладка. Вкладок сім, проходять їх по одній, тож
	 * без лічильника позицію доводиться тримати в голові.
	 */
	progressOf(checks: readonly { id: string }[]): { done: number; total: number } {
		const done = checks.filter(
			(check) => this.marks[check.id]?.version === __APP_VERSION__
		).length;
		return { done, total: checks.length };
	}

	/**
	 * Стирання у два кроки (§ 6.3): перший виклик лише зводить кнопку, другий
	 * стирає. Повертає `true`, коли позначки справді зникли.
	 */
	requestClear(): boolean {
		if (!this.clearArmed) {
			this.clearArmed = true;
			this.rearm();
			return false;
		}
		this.clear();
		return true;
	}

	/**
	 * Зведення знімається САМО через п'ять секунд (§ 6.3.1, `BETA-CLEAR-DISARM`).
	 *
	 * `disarmClear()` існував і його не кликав ніхто: кнопка лишалася зведеною
	 * до перезавантаження, тобто наступний прихід на сторінку починався з того,
	 * що між усією роботою і порожнім списком стоїть ОДНЕ натискання — і вигляд
	 * кнопки про це вже не кричав, бо людина не бачила, як вона зводилася.
	 *
	 * П'ять секунд — більше, ніж треба прочитати «Точно стерти?» і натиснути
	 * вдруге, і значно менше, ніж пауза між двома відвідуваннями.
	 */
	private armTimer: ReturnType<typeof setTimeout> | undefined;

	private rearm() {
		clearTimeout(this.armTimer);
		this.armTimer = setTimeout(() => (this.clearArmed = false), 5000);
	}

	/** Знімає зведення, нічого не стираючи: кнопка не лишається зарядженою. */
	disarmClear() {
		clearTimeout(this.armTimer);
		this.clearArmed = false;
	}

	clear() {
		this.marks = {};
		this.reportFallback = "";
		clearTimeout(this.armTimer);
		this.clearArmed = false;
		storage.remove(STORAGE_KEY);
	}

	/**
	 * У звіті: версія збірки, час в ISO, `userAgent`, мова, тема, ЛИШЕ позначені
	 * пункти і поламане вгорі (§ 6.1). Перелік недивленого зробив би звіт
	 * нечитним — а читає його той, хто шукає, що саме полагодити.
	 *
	 * Пункт, позначений зламаним при `coverage: "covered"`, несе окремий рядок:
	 * це звіт про дефект ТЕСТА, а не сайту, і новина гірша за звичайний баг, бо
	 * знецінює всі зелені прогони (§ 3).
	 */
	report(lang: "uk" | "en"): string {
		// Локальні довідники на один виклик, а не стан. Складаються з масиву, а
		// не мутацією: `SvelteMap` дав би реактивність, на яку ніхто не
		// підписаний, і пережив би сам звіт.
		const byId = new Map(ALL_CHECKS.map((c) => [c.id, c]));
		const tabOf = new Map(
			BETA_TABS.flatMap((tab) => tab.checks.map((c) => [c.id, tab.title[lang]] as const))
		);

		const order: Record<Vote, number> = { fail: 0, unclear: 1, skip: 2, ok: 3 };
		const label: Record<Vote, string> = {
			fail: "[НЕ ПРАЦЮЄ]",
			unclear: "[НЕ ЗРОЗУМІЛО]",
			skip: "[ПРОПУЩЕНО]",
			ok: "[ПРАЦЮЄ]"
		};

		const marked = Object.entries(this.marks)
			.map(([id, mark]) => ({ id, mark, check: byId.get(id) }))
			.filter((row): row is { id: string; mark: Mark; check: BetaCheck } => row.check !== undefined)
			.sort((a, b) => order[a.mark.vote] - order[b.mark.vote]);

		const head = [
			"--- BETA CHECKLIST REPORT ---",
			`VERSION: ${__APP_VERSION__}`,
			`DATE: ${new Date().toISOString()}`,
			`URL: ${window.location.href}`,
			`USER_AGENT: ${navigator.userAgent}`,
			`LANG: ${lang}`,
			`THEME: ${document.documentElement.getAttribute("data-theme") ?? "?"}`,
			`MARKED: ${marked.length}/${this.total}`,
			"---"
		];

		if (marked.length === 0) return [...head, "(жодного позначеного пункта)"].join("\n");

		const body = marked.flatMap(({ id, mark, check }) => {
			const lines = [
				`${label[mark.vote]} ${id} (${tabOf.get(id) ?? "?"})`,
				`    ${check.text[lang]}`
			];
			if (mark.version !== __APP_VERSION__) {
				lines.push(`    (позначено на версії ${mark.version})`);
			}
			if (mark.vote !== "ok" && check.coverage === "covered" && check.test) {
				lines.push(`    !!! ПУНКТ ПОКРИТО АВТОТЕСТОМ ${check.test} —`);
				lines.push("        тест не побачив цієї помилки");
			}
			return lines;
		});

		return [...head, ...body].join("\n");
	}
}

export const betaChecklist = new BetaChecklistState();
