import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * CI-CD-AND-TOOLS-v8 § 3 — workflow теж код, і його стан перевіряється.
 *
 * Пайплайн живе поза межами всіх інших гейтів: `svelte-check` його не читає,
 * ESLint не читає, тести не читають. Помилка в ньому виявляється або на
 * наступному push (у кращому разі), або взагалі ніколи — коли крок мовчки
 * перестає щось перевіряти, а зелена галочка лишається.
 */
const DIR = '.github/workflows';

const files = existsSync(DIR) ? readdirSync(DIR).filter((f) => /\.ya?ml$/.test(f)) : [];

/**
 * ВМІСТ WORKFLOW ЧИТАЄТЬСЯ ЛИШЕ ЧЕРЕЗ ЦЕ, і `\r\n` тут нормалізується.
 *
 * Розбір кроків нижче вимагає `\n`, і це не косметика. У JavaScript `.` не
 * збігається з `\r` — це термінатор рядка, — а `$` без прапорця `m` стоїть перед
 * `\n`, але не перед `\r`. Тому `/^(\s+)- name: (.*)$/` на рядку
 * «      - name: Install dependencies\r» не збігається ЖОДНОГО разу.
 *
 * Наслідок цього такий: у CI чекаут із `\n`, і розбір бачить усі кроки; на
 * Windows-чекауті `core.autocrlf` дає `\r\n`, і той самий розбір бачить НУЛЬ
 * кроків. Тобто тест червоніє локально на тому, що в CI зелене, — а це гірше за
 * відсутню перевірку: вона привчає не дивитися на червоне.
 *
 * Тут це ПРОФІЛАКТИКА, не лікування, і так і треба читати: workflow у робочому
 * дереві лежать із `\n`, і розбір ніколи не бачив нуля. Коли ці рядки писалися,
 * трималося це на випадковості — форму закінчень не фіксувало ніщо. Відтоді
 * зʼявився `.gitattributes` із `* text=auto eol=lf`, тобто свіжий `git clone`
 * на Windows із `core.autocrlf=true` (типовий вибір інсталятора git) більше не
 * віддає `\r\n`, і головний шлях до сліпого розбору закритий у корені.
 *
 * Нормалізація тут лишається, і не з інерції. `.gitattributes` керує тим, що
 * git КЛАДЕ в робоче дерево, і мовчить про все інше: файл, дописаний редактором
 * із власним налаштуванням, згенерований скрипт, вміст, вставлений із буфера.
 * Два незалежні захисти від одного класу — рівно та ціна, яку цей клас уже
 * стягнув із сусідніх проєктів пакета (`teatralo4ka.odesa.ua`, `MindStep`):
 * двічі, і обидва рази коштувало прогону, витраченого на пошук причини.
 *
 * Нормалізація стоїть на МЕЖІ читання, а не в розборі, і саме тому. Полагодити
 * можна було й сам `stepsOf` — тоді наступна регулярка без `m`, яку тут
 * допишуть, наступила б на те саме. Один раз при читанні = клас зникає для всіх
 * перевірок файлу.
 */
const readWorkflow = (file: string): string =>
	readFileSync(`${DIR}/${file}`, 'utf8').replace(/\r\n/g, '\n');

const all = files.map((f) => readWorkflow(f)).join('\n');
const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as {
	scripts?: Record<string, string>;
};
const scripts = pkg.scripts ?? {};

describe('перевірка жива', () => {
	it('workflow знайдено', () => {
		expect(files.length, 'у .github/workflows немає жодного yml — перевіряти нема що').toBeGreaterThan(0);
	});
});

describe('CI', () => {
	it('тести запускаються в CI (§ 1.6)', () => {
		expect(/run:\s*npm (test|run test)/.test(all), 'у workflow немає кроку з тестами').toBe(true);
	});

	it('використовується npm ci, а не npm install', () => {
		expect(/run:\s*npm install\b/.test(all), 'npm install робить білд невідтворюваним').toBe(
			false
		);
	});

	it('Playwright має крок встановлення браузерів (§ 1.3)', () => {
		if (!/playwright test/.test(all)) return;
		expect(/playwright install/.test(all), 'без install крок падає на відсутньому браузері').toBe(
			true
		);
	});

	it('жоден тестовий скрипт не у watch-режимі (§ 1.4)', () => {
		// Не лише `test`: гейтом у workflow буває `test:unit`, `test:report`,
		// `test:ci` — і саме там watch і зустрічається, бо `test` перевіряють, а
		// решту ні. `test:watch` виключений навмисно: він для цього й існує.
		const watchers = Object.entries(scripts)
			.filter(([name]) => /^test(:|$)/.test(name) && name !== 'test:watch')
			.filter(([, cmd]) => /^vitest\s*$/.test(cmd));
		expect(watchers, 'watch-режим підвисне поза CI, де немає CI=true').toEqual([]);
	});

	/**
	 * Пункт поза шаблоном пакета — знайдений у цих проєктах.
	 *
	 * Workflow кличе npm-скрипти за іменем. Перейменування скрипта в
	 * `package.json` не ламає нічого локально й нічого не ламає на збірці: воно
	 * ламає рівно той крок CI, який на нього посилався, і виявляється це вже
	 * після push. Тут це видно до коміту.
	 */
	it('кожен npm-скрипт із workflow існує в package.json', () => {
		const referenced = [...all.matchAll(/run:\s*npm run ([\w:-]+)/g)].map((m) => m[1]);
		const missing = [...new Set(referenced)].filter((name) => !(name in scripts));
		expect(
			missing,
			`workflow кличе скрипт, якого немає — крок упаде на push: ${missing.join(', ')}`
		).toEqual([]);
	});
});

/**
 * Впала перевірка не забирає звіт у решти (CI-CD-AND-TOOLS-v8 § 1.8).
 *
 * ## Що саме ловить ця перевірка
 *
 * GitHub за замовчуванням НЕ запускає кроки після впалого. Job із рядка
 * `check → lint → test → audit` при червоному `lint` дає один рядок у звіті —
 * і про тести з аудитом відомо не «зелені» й не «червоні», а НІЧОГО.
 *
 * Це не гіпотеза. У `teatralo4ka` крок `Lint` падав на 26 помилках, і `gh run
 * list` показував `failure` на шести послідовних пушах; три наступні гейти
 * (`Unit tests`, `Audit`, `Validate content`) за ці дві доби не виконалися ані
 * разу. Червоне при цьому стало звичним фоном — тобто гірше за зелену галочку
 * без прогону, бо виглядає як чесне падіння.
 *
 * ## Три класи кроків (ревізія 9.5 канону)
 *
 * Раніше тут було два класи, і другий формулювався як бланкетне виключення:
 * усе, що залежить від `build/` або від браузерів, умови не отримувало зовсім.
 * Причина була слушна — запускати такий крок після впалої збірки означає не
 * звіт, а шум, — але наслідок неправильний: під цим виключенням ті самі гейти
 * мовчали й тоді, коли збірка ціла, а впав, скажімо, лінтер. Прохід по
 * дев'ятьох проєктах 2026-09-16 показав, що так зробили сім із них.
 *
 *   НЕЗАЛЕЖНИЙ ГЕЙТ ....... `!cancelled()`
 *     типи, lint, юніт-тести, аудит, валідація вмісту, паритет мов — і E2E:
 *     Playwright піднімає ВЛАСНИЙ preview, а не читає теку для деплою.
 *
 *   ПІСЛЯЗБІРКОВИЙ ГЕЙТ ... `!cancelled() && steps.<build>.outcome == 'success'`
 *     `check:build`, `check:bundle`, `git diff --exit-code`, Lighthouse.
 *     Дає звіт щоразу, коли є що міряти, і мовчить лише тоді, коли нема.
 *
 *   ПОБІЧНИЙ ЕФЕКТ ........ умови немає
 *     `build`, `deploy`, `upload-pages-artifact`. Деплой після впалого гейта —
 *     це і є те, від чого гейт захищає.
 *
 * Гейт визначається за КОМАНДОЮ, а не за назвою кроку: назви в проєктах різні
 * («Lint» / «Linting», «Unit Tests» / «Run unit tests»), команди однакові.
 *
 * Перший гейт у job `if` не потребує: до нього ще ніщо не падало.
 */
const INDEPENDENT_GATE =
	/npm run check(?![:\w])|npm run check:(worker|i18n)\b|npm run lint(?![:\w])|npm (run )?test(?!:(e2e|watch))(:\w+)?(?!\S)|npm run audit:ci\b|npm run test:e2e\b|npx playwright test|npm run validate-content\b/;
/** Виглядає гейтом, але залежить від збірки чи браузерів. */
/**
 * Гейти, яким потрібна ЗІБРАНА тека, — третій клас із ревізії 9.5 канону.
 *
 * Раніше цей перелік був ширший (сюди входили Playwright і `check:rules`), і
 * кроки з нього виводилися з-під правила зовсім. Прохід по дев'ятьох проєктах
 * 2026-09-16 показав, чим це коштувало: під бланкетним виключенням вони мовчать
 * і тоді, коли збірка ціла, а впав, скажімо, лінтер. Тепер вони не виключені, а
 * мають ВЛАСНУ умову — `steps.<build>.outcome == 'success'` (§ 1.8).
 *
 * Playwright звідси прибрано свідомо: він піднімає власний `preview`, а не
 * читає теку для деплою, тобто це незалежний гейт. Під старим прочитанням його
 * забирав будь-який попередній червоний крок — включно з `npm audit`.
 */
const BUILD_DEPENDENT = /check:build|check:bundle|git diff --exit-code|lhci/;

/**
 * Кроки одного workflow у порядку появи, з розбиттям на job.
 *
 * Розбір регуляркою, а не YAML-парсером: `js-yaml` є не в кожному проєкті, а
 * додавати залежність заради однієї перевірки дорожче за розбір рівнів відступу.
 * Ціна — перевірка «розбір живий» нижче, без якої порожній результат читався б
 * як «порушень немає».
 */
function stepsOf(text: string): { job: string; name: string; body: string }[] {
	const steps: { job: string; name: string; body: string }[] = [];
	const lines = text.split('\n');
	let job = '(поза job)';
	for (let i = 0; i < lines.length; i++) {
		const jobLine = /^ {2}([A-Za-z0-9_.-]+):\s*$/.exec(lines[i]);
		if (jobLine) {
			job = jobLine[1];
			continue;
		}
		const stepLine = /^(\s+)- name: (.*)$/.exec(lines[i]);
		if (!stepLine) continue;
		const [, indent, name] = stepLine;
		let j = i + 1;
		// Коментар на рівні кроку належить НАСТУПНОМУ кроку: інакше рядок
		// «# playwright install без кешу…» приліплюється до `Audit dependencies`
		// і виключає його як залежний від браузерів.
		while (
			j < lines.length &&
			!new RegExp(`^${indent}- `).test(lines[j]) &&
			!new RegExp(`^${indent}#`).test(lines[j])
		) {
			j++;
		}
		steps.push({ job, name: name.trim(), body: lines.slice(i, j).join('\n') });
	}
	return steps;
}

describe('гейти не ховають один одного (CI-CD-AND-TOOLS-v8 § 1.8)', () => {
	// Свій перелік файлів, а не спільний `all`: назва файлу потрібна в тексті
	// помилки, а склеєний вміст її втрачає.
	const gates = files.flatMap((file) =>
		stepsOf(readWorkflow(file))
			.filter((s) => INDEPENDENT_GATE.test(s.body) && !BUILD_DEPENDENT.test(s.body))
			.map((s) => ({ ...s, file }))
	);

	it('розбір живий: незалежні статичні гейти знайдено', () => {
		expect(
			gates.length,
			'у workflow не знайдено жодного кроку з `npm run check/lint/test/audit` — ' +
				'або розбір зламався, або гейтів справді немає; обидва випадки червоні'
		).toBeGreaterThan(0);
	});

	it('кожен гейт після першого в job несе `if: !cancelled()`', () => {
		const seen = new Set<string>();
		const offenders: string[] = [];
		for (const gate of gates) {
			const key = `${gate.file}::${gate.job}`;
			const isFirst = !seen.has(key);
			seen.add(key);
			if (isFirst) continue;
			if (!/!cancelled\(\)/.test(gate.body)) {
				offenders.push(`${gate.file} → ${gate.job} → «${gate.name}»`);
			}
		}
		expect(
			offenders,
			`перший червоний гейт забере звіт у цих кроків:\n${offenders.join('\n')}`
		).toEqual([]);
	});

	/**
	 * Післязбіркові гейти: `!cancelled() && steps.<build>.outcome == 'success'`
	 * (CI-CD-AND-TOOLS-v9 § 1.8, третій клас).
	 *
	 * Голе `!cancelled()` тут було б гірше за відсутність умови: крок побіг би й
	 * після впалої збірки й дав вторинне падіння «теки немає», яке ховає справжню
	 * причину. А без умови взагалі — мовчить і тоді, коли міряти є що.
	 */
	/**
	 * Підготовка гейта успадковує умову гейта (CI-CD-AND-TOOLS-v9 § 1.8, 9.6).
	 *
	 * Заміряно в `Slovko`, прогін 35075608772 — перший після переходу на три
	 * класи. `Unit tests` упав, E2E під новим `!cancelled()` чесно побіг далі, а
	 * `Install Playwright chromium` умови не мав і його пропустили. Замість
	 * одного справжнього дефекту у звіті стало сорок рядків
	 * `browserType.launch: Executable doesn't exist` — тобто стан ГІРШИЙ за той,
	 * що був до послаблення: доти E2E чесно пропускали.
	 */
	it('підготовка E2E несе ту саму умову, що й сам E2E', () => {
		const PREP = /playwright install|ms-playwright/;
		const E2E_STEP = /playwright test|npm run test:e2e/;
		const offenders: string[] = [];

		for (const file of files) {
			const steps = stepsOf(readFileSync(`${DIR}/${file}`, 'utf8'));
			const byJob = new Map<string, typeof steps>();
			for (const step of steps) {
				if (!byJob.has(step.job)) byJob.set(step.job, []);
				byJob.get(step.job)!.push(step);
			}
			for (const [job, jobSteps] of byJob) {
				const gate = jobSteps.find((s) => E2E_STEP.test(s.body) && !PREP.test(s.body));
				if (!gate || !/!cancelled\(\)/.test(gate.body)) continue;
				for (const step of jobSteps) {
					if (!PREP.test(step.body)) continue;
					if (/!cancelled\(\)/.test(step.body)) continue;
					offenders.push(`${file} → ${job} → «${step.name}»`);
				}
			}
		}

		expect(
			offenders,
			`E2E побіжить без браузерів і впаде не на дефекті:\n${offenders.join('\n')}`
		).toEqual([]);
	});

	/**
	 * Крок, що біжить ЛИШЕ при падінні, гейтом не є за визначенням: його вердикт
	 * нічого не каже про продукт, він реагує на чужий вердикт. Три класи § 1.8
	 * такого кроку не описують — це четвертий рід, і впізнається він за умовою.
	 *
	 * Без цього рядка перевірка ловила сповіщення в `budgets.yml`: у тілі Issue
	 * згадано `npm run check:bundle`, і класифікація за ЗГАДКОЮ зарахувала крок
	 * у післязбіркові гейти. Тобто перевірка падала на тексті повідомлення.
	 */
	const isFailureHandler = (body: string) => /if:[^\n]*failure\(\)/.test(body);

	it('післязбірковий гейт несе умову на результат збірки', () => {
		const afterBuild = files.flatMap((file) =>
			stepsOf(readWorkflow(file))
				.filter((s) => BUILD_DEPENDENT.test(s.body) && !isFailureHandler(s.body))
				.map((s) => ({ ...s, file }))
		);
		const seenBuild = new Set<string>();
		const offenders: string[] = [];
		for (const gate of afterBuild) {
			const key = `${gate.file}::${gate.job}`;
			const isFirst = !seenBuild.has(key);
			seenBuild.add(key);
			if (isFirst) continue;
			if (!/!cancelled\(\)\s*&&\s*steps\.\w+\.outcome\s*==\s*'success'/.test(gate.body)) {
				offenders.push(`${gate.file} → ${gate.job} → «${gate.name}»`);
			}
		}
		expect(
			offenders,
			`післязбірковий гейт без умови на збірку:\n${offenders.join('\n')}`
		).toEqual([]);
	});

	it('`continue-on-error` не стоїть на гейтах', () => {
		// `continue-on-error: true` — не альтернатива `!cancelled()`, а
		// протилежність: job зеленіє при червоному гейті. Це рівно те, що § 1.6
		// забороняє.
		const lax = gates
			.filter((g) => /continue-on-error:\s*true/.test(g.body))
			.map((g) => `${g.file} → «${g.name}»`);
		expect(lax, `гейт, який не валить job:\n${lax.join('\n')}`).toEqual([]);
	});
});

/**
 * `--legacy-peer-deps` у CI (DEPENDENCIES-v8 § 2.4, `DEP-TOOL-ENGINE-CONFLICT`).
 *
 * Прапорець знімає перевірку peer-залежностей для УСЬОГО дерева — тобто гасить
 * сигнал там, де він потрібен, заради одного пакета, який його породив. І
 * головне: він переживає причину. У `MindStep` його додали 2026-03-03 комітом
 * «resolve Vite 7 dependency conflict» і не знімали пів року; на 2026-08-23
 * `npm ci` без прапорця проходить чисто, тобто екосистема наздогнала Vite 7
 * давно, а перевірка peer-залежностей лишалася вимкненою.
 *
 * Правильний спосіб для інструмента, чиї транзитивні `engines` конфліктують із
 * проєктом, — обгортка над `npx` із послабленням РІВНО для дочірнього процесу
 * (`scripts/firebase-cli.mjs`), а не прапорець на весь install.
 *
 * Перевірка тримає нуль: у шести проєктах із семи прапорця не було ніколи, і
 * ратчет на нулі коштує нічого — зате перша ж спроба «швидко полагодити install»
 * стає видимою в прогоні, а не через пів року.
 */
describe('install у CI не глушить перевірку peer-залежностей', () => {
	it('жоден workflow не кличе npm із --legacy-peer-deps', () => {
		const offenders = files.filter((file) => /--legacy-peer-deps/.test(readWorkflow(file)));
		expect(
			offenders,
			'прапорець знімає перевірку peer-залежностей для всього дерева; ' +
				'для інструмента з конфліктом engines є обгортка над npx (DEPENDENCIES-v8 § 2.4):\n' +
				offenders.join('\n')
		).toEqual([]);
	});

	it('перевірка жива: workflow прочитано', () => {
		expect(files.length, 'у .github/workflows немає жодного yml').toBeGreaterThan(0);
	});
});

/**
 * Версія Node в трьох місцях одразу (DEPENDENCIES-v8 § 2.3, CI-CD-AND-TOOLS-v8 § 1.2).
 *
 * `engines.node`, `.nvmrc` і `node-version` у workflow мусять називати ту саму
 * мажорну версію. Розбіжність дає найнеприємніший клас падіння: локально не
 * відтворюється взагалі, бо локально стоїть третя версія.
 *
 * Аудит v8 (прохід 4) заміряв стан: із семи проєктів трійку мали ДВА
 * (`VetCrewGames`, `teatralo4ka`), а `as5.odesa.ua` тримав у CI Node 20 — версію,
 * що вийшла з підтримки 2026-04-30 — і не мав ні `engines`, ні `.nvmrc`, тобто
 * розходження не бачив жоден гейт.
 *
 * Форма `engines.node` — `">=X.Y.Z"`: перевірка порівнює мажори, а не рядки,
 * інакше `">= 22"` і `">=22.12.0"` читалися б як розбіжність.
 */
describe('версія Node узгоджена в трьох місцях (§ 2.3)', () => {
	/** Найбільший мажор із діапазону виду `>=22.12.0`; null, якщо форма інша. */
	const majorOfRange = (range: string): number | null => {
		const m = /^>=\s*(\d+)/.exec(range.trim());
		return m ? Number(m[1]) : null;
	};

	it('engines.node, .nvmrc і node-version у CI називають той самий мажор', () => {
		const pkgJson = JSON.parse(readFileSync('package.json', 'utf8')) as {
			engines?: Record<string, string>;
		};
		const engines = pkgJson.engines?.node;
		expect(engines, 'у package.json немає engines.node').toBeDefined();

		const enginesMajor = majorOfRange(engines as string);
		expect(enginesMajor, `engines.node="${engines}" не у формі ">=X"`).not.toBeNull();

		expect(
			existsSync('.nvmrc'),
			'немає .nvmrc — локальна версія ні з чим не звіряється'
		).toBe(true);
		const nvmrcMajor = Number(
			readFileSync('.nvmrc', 'utf8').trim().replace(/^v/, '').split('.')[0]
		);
		expect(nvmrcMajor, '.nvmrc не містить номера версії').not.toBeNaN();

		const setupNodeSteps = files.flatMap((file) =>
			stepsOf(readWorkflow(file))
				.filter((s) => /uses:\s*actions\/setup-node@/.test(s.body))
				.map((s) => ({ ...s, file }))
		);
		expect(
			setupNodeSteps.length,
			'у workflow не знайдено жодного кроку actions/setup-node — перевірка мертва'
		).toBeGreaterThan(0);

		const badSteps: string[] = [];
		for (const step of setupNodeSteps) {
			if (/node-version-file:\s*["']?\.nvmrc["']?/.test(step.body)) continue;
			const literal = /node-version:\s*["']?v?(\d+)/.exec(step.body);
			if (!literal) {
				badSteps.push(`${step.file} → «${step.name}»: немає ані node-version-file: .nvmrc, ані node-version`);
				continue;
			}
			const major = Number(literal[1]);
			if (major !== nvmrcMajor) {
				badSteps.push(`${step.file} → «${step.name}»: node-version ${major} розходиться з .nvmrc (${nvmrcMajor})`);
			}
		}
		expect(badSteps, badSteps.join('\n')).toEqual([]);
		expect(
			nvmrcMajor,
			`.nvmrc ${nvmrcMajor} не збігається з мажором engines.node "${engines}"`
		).toBe(enginesMajor);
	});
});

/**
 * Вивантажується та збірка, яку перевіряли (CI-CD-AND-TOOLS-v9 § 1.10,
 * `CI-DEPLOY-ORDER`, HIGH).
 *
 * Дефект живе не в кроці, а в ПОРЯДКУ кроків, і саме тому його не бачить
 * жоден інший гейт: кожен міряє теку `build/`, яка на момент його погляду
 * правильна.
 *
 * ЗАМІРЯНО В СУСІДНЬОМУ ПРОЄКТІ ПАКЕТА (`adoptananimal`, 2026-08-26).
 * `playwright.config.ts` піднімав власний сервер командою
 * `npm run build && npm run preview` — у ту саму теку `build/`, але без
 * змінних, які має лише крок збірки для деплою. Крок E2E стояв НИЖЧЕ збірки,
 * тож порядок був: правильна збірка → зелений `check:build` над нею → E2E
 * перезаписує `build/` збіркою з порожньою базою → `upload-pages-artifact`
 * вивантажує саме її. Сайт відкривався, бо пререндер робить шляхи до ресурсів
 * відносними. Але `canonical` кожної з 229 сторінок і кожен `<loc>` у
 * `sitemap.xml` вказували на корінь СУСІДНЬОГО сайту на спільному домені.
 *
 * ЧОМУ ЦЕ РЕАЛЬНИЙ РИЗИК САМЕ ТУТ. `playwright.config.ts` цього проєкту має
 * рівно таку `webServer.command`, і в `deploy.yml` крок E2E стоїть ВИЩЕ
 * збірки. Тобто зараз порядок правильний — і тримається він винятково тим, що
 * хтось про це помʼятає при наступній правці workflow. Ціна помилки:
 * `alik532ua.github.io/CV/` у canonical поїхало б на корінь origin, який
 * віддає інший репозиторій.
 *
 * Lighthouse між збіркою й upload — НЕ порушення: `staticDistDir: ./build`
 * читає теку, а не пише в неї, і міряє рівно те, що поїде. Правило про
 * «власну збірку» стосується команд, які теку ПЕРЕЗАПИСУЮТЬ.
 */
describe('вивантажується перевірена збірка (CI-DEPLOY-ORDER)', () => {
	/** Команди, які створюють `build/` заново. */
	const REBUILDS = /npm run build\b|npm run preview\b|npm run test:e2e\b|playwright test\b/;
	/** Прогони, що збирають сайт ДЛЯ СЕБЕ, а не для деплою. */
	const OWN_BUILD = /playwright|test:e2e|lhci|npm run preview\b/;

	/**
	 * Збірка для деплою — ПЕРША, що передує вивантаженню, а не остання.
	 *
	 * «Остання перед upload» виглядає природніше й саме тому не працює.
	 * Заміряно тут, на зворотному експерименті: коли між збіркою й
	 * вивантаженням дописати другий `npm run build`, він сам стає «останнім»,
	 * між ним і upload уже нічого немає — і перевірка лишається ЗЕЛЕНОЮ на
	 * рівно тому дефекті, від якого стоїть. Перший варіант цього правила саме
	 * так і промовчав.
	 *
	 * Прогони з власною збіркою (`playwright`, `lhci`, `preview`) на роль
	 * збірки для деплою не претендують, навіть якщо в їхньому `run:` є
	 * `npm run build`: там вона побічний ефект.
	 */
	const deployBuild = (steps: { name: string; body: string }[]) => {
		const upload = steps.findIndex((s) => /upload-pages-artifact/.test(s.body));
		return steps
			.slice(0, upload)
			.map((s, i) => ({ s, i }))
			.find(({ s }) => /npm run build\b/.test(s.body) && !OWN_BUILD.test(s.body));
	};

	const uploads = files
		.map((file) => ({ file, steps: stepsOf(readWorkflow(file)) }))
		.filter(({ steps }) => steps.some((s) => /upload-pages-artifact/.test(s.body)));

	it('розбір живий: крок вивантаження артефакту знайдено', () => {
		expect(
			uploads.length,
			'жоден workflow не вивантажує артефакт Pages — або розбір зламався, ' +
				'або деплой робиться інакше, і це правило треба переписати'
		).toBeGreaterThan(0);
		for (const { file, steps } of uploads) {
			expect(
				steps.filter((s) => REBUILDS.test(s.body)).length,
				`у ${file} не знайдено жодного кроку, що збирає сайт — розбір читає не те`
			).toBeGreaterThan(0);
		}
	});

	it('між збіркою для деплою і вивантаженням немає команди, що пише в build/', () => {
		const offenders: string[] = [];
		for (const { file, steps } of uploads) {
			const build = deployBuild(steps);
			expect(build, `у ${file} перед вивантаженням немає кроку збірки`).toBeDefined();
			if (!build) continue;
			const upload = steps.findIndex((s) => /upload-pages-artifact/.test(s.body));

			for (const step of steps.slice(build.i + 1, upload)) {
				if (REBUILDS.test(step.body)) offenders.push(`${file}: «${step.name}»`);
			}
		}
		expect(
			offenders,
			'крок після збірки для деплою перезаписує `build/`: вивантажиться НЕ те,\n' +
				'що перевірили гейти. Прогони з власною збіркою (Playwright, Lighthouse\n' +
				'із власним сервером) стоять ВИЩЕ збірки для деплою:\n' +
				offenders.join('\n')
		).toEqual([]);
	});

	it('кожен крок із власною збіркою стоїть вище збірки для деплою', () => {
		const offenders: string[] = [];
		for (const { file, steps } of uploads) {
			const build = deployBuild(steps);
			if (!build) continue;

			for (const [i, step] of steps.entries()) {
				if (i === build.i) continue;
				if (REBUILDS.test(step.body) && i > build.i) {
					offenders.push(`${file}: «${step.name}» (крок ${i + 1} проти збірки ${build.i + 1})`);
				}
			}
		}
		expect(
			offenders,
			'прогін із власною збіркою стоїть НИЖЧЕ збірки для деплою — навіть якщо він\n' +
				'нижче й за вивантаження, він робить сенс порядку кроків залежним від того,\n' +
				'хто наступний правитиме workflow:\n' +
				offenders.join('\n')
		).toEqual([]);
	});
});

/**
 * Мажор дії не каже, на якому Node вона працює (CI-CD-AND-TOOLS-v9 § 1.9,
 * `CI-ACTION-RUNTIME`, MEDIUM; `GATE-CI-PIPELINE`).
 *
 * ЩО САМЕ ЛОВИТЬ ЦЕЙ ЛЕДЕР, А ЩО НІ. Рантайм дії лежить у полі `runs.using`
 * її `action.yml` і з номера релізу НЕ виводиться: канон заміряв 2026-08-23
 * дві дії, які на найновішому тоді мажорі стояли на `node20`, тобто «підняти
 * на наступний мажор» попередження про застарілий рантайм із них не знімало.
 * Прочитати це поле можна лише запитом до репозиторію самої дії, а гейт, який
 * лізе в мережу, ламається без неї — і ламається в CI, де мережа є, тихіше за
 * все. Тому тут НЕ перевіряється значення `runs.using`.
 *
 * Перевіряється інше й важливіше: щоб перелік дій у workflow і перелік
 * заміряних дій не розходилися мовчки. Правило каже звіряти рантайм ПРИ
 * КОЖНОМУ підйомі; доти це трималося на тому, що хтось про це пам'ятатиме, і
 * єдиним слідом був абзац у `PROJECT-CONTEXT.md`. Тепер підйом мажора робить
 * прогін червоним і друкує команду, якою міряють.
 *
 * ЧОМУ ЗНАЧЕННЯ ЗАРАЗ «не заміряно», А НЕ ЧИСЛО. Записати сюди рантайм із
 * пам'яті заборонено тим самим правилом, що й решту чисел
 * (AI-AGENT-PITFALLS-v9 § 5.5.1): це виглядало б заміром, читалося б заміром і
 * старіло б тихо. Шість «не заміряно» — це чесний стан боргу, до того ж
 * лічильний: досі він був прозою в одному рядку документа.
 *
 * ЯК ЗАМІРЯТИ (по одній дії, результат вписати замість «не заміряно» разом із
 * датою):
 *
 *   gh api repos/<owner>/<action>/contents/action.yml --jq '.content' \
 *     | base64 -d | grep "using:"
 *
 * Дія іншого автора «за компанію» не піднімається, і дія на composite Node не
 * запускає взагалі — попередження тоді дає ВКЛАДЕНА дія, якої у workflow
 * немає (§ 1.9). Обидва випадки описуються тут же, у значенні запису.
 */
const ACTION_RUNTIME: Record<string, string> = {
	'actions/checkout@v7': 'не заміряно',
	'actions/setup-node@v7': 'не заміряно',
	'actions/cache@v6': 'не заміряно',
	'actions/upload-artifact@v7': 'не заміряно',
	'actions/upload-pages-artifact@v5': 'не заміряно',
	'actions/deploy-pages@v5': 'не заміряно',
	// Заміряно 2026-09-17 тією самою командою, яку радить повідомлення нижче:
	// `gh api repos/actions/github-script/contents/action.yml?ref=v8` → node24.
	// Звірено й із v9 — там теж node24, тобто підйом мажора рантайму не змінить.
	'actions/github-script@v8': 'node24'
};

describe('рантайм дій CI звіряється при підйомі (CI-ACTION-RUNTIME)', () => {
	/** `owner/action@major` кожного `uses:` у workflow. */
	const used = [
		...new Set(
			[...all.matchAll(/uses:\s*([\w.-]+\/[\w.-]+)@(v\d+)/g)].map((m) => `${m[1]}@${m[2]}`)
		)
	].sort();

	it('розбір живий: дії у workflow знайдено', () => {
		expect(
			used.length,
			'у workflow не знайдено жодного `uses:` — розбір читає не те, і ледер нижче ' +
				'доводив би щось про себе самого'
		).toBeGreaterThan(3);
	});

	it('кожна дія з workflow є в ледері', () => {
		const missing = used.filter((a) => !(a in ACTION_RUNTIME));
		expect(
			missing,
			'мажор дії піднято, а рантайм при цьому не звірено. Номер релізу про\n' +
				'`runs.using` не каже нічого, тож підйом сам по собі попередження не знімає.\n' +
				'Заміряти й вписати в ACTION_RUNTIME:\n' +
				missing
					.map(
						(a) =>
							`  gh api repos/${a.split('@')[0]}/contents/action.yml --jq '.content' | base64 -d | grep "using:"`
					)
					.join('\n')
		).toEqual([]);
	});

	it('у ледері немає запису про дію, якої у workflow вже немає', () => {
		const stale = Object.keys(ACTION_RUNTIME).filter((a) => !used.includes(a));
		expect(
			stale,
			'запис пережив саму дію: наступний прочитає його як стан пайплайну,\n' +
				`а це історія: ${stale.join(', ')}`
		).toEqual([]);
	});

	it('кожен запис ледера має або замір, або названу причину його відсутності', () => {
		const empty = Object.entries(ACTION_RUNTIME)
			.filter(([, note]) => note.trim().length < 5)
			.map(([action]) => action);
		expect(
			empty,
			`запис без значення читається як «заміряно й усе гаразд»: ${empty.join(', ')}`
		).toEqual([]);
	});
});
