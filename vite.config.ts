import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { SITE_BASE } from './src/lib/config/site.js';
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import pkg from "./package.json" with { type: "json" };

/**
 * Хеш інлайн-скрипта першого кадру — ОБЧИСЛЕНИЙ із `src/app.html`, а не
 * вписаний рядком (SECURITY-v8 § 16).
 *
 * Рядком він тут уже стояв і вже розходився зі скриптом: правка скрипта міняє
 * хеш, і зібраний сайт починає блокувати власний скрипт — у dev при цьому все
 * зелено, бо там політика приїжджає заголовком із nonce. Наступного разу
 * розійтися нічому: значення береться з того самого файлу, який SvelteKit
 * покладе у `<head>`.
 *
 * Регулярка бере ПЕРШИЙ `<script>` без атрибутів — саме таким є скрипт першого
 * кадру; `<script type="application/ld+json">` під неї не підпадає. Порожній
 * результат означав би хеш порожнього рядка в політиці, тому це помилка збірки,
 * а не мовчазний фолбек.
 */
const inlineScript = readFileSync('src/app.html', 'utf8').match(/<script>([\s\S]*?)<\/script>/)?.[1];

if (!inlineScript) {
	throw new Error('svelte.config.js: у src/app.html немає інлайн-скрипта — CSP нічого хешувати');
}

/**
 * CRLF нормалізується в LF ПЕРЕД хешуванням, і це не про охайність.
 *
 * Браузер хешує не байти файлу, а текстовий вузол `<script>` після розбору HTML,
 * а розбір нормалізує CRLF у LF («preprocessing the input stream» у HTML
 * Standard). Тут `app.html` наразі лежить із LF, тож без цього рядка все
 * працювало б і далі — але працювало б ВИПАДКОВО: одна зміна `core.autocrlf`,
 * один свіжий клон на Windows, і в політику поїде хеш, якого браузер не приймає.
 *
 * Ціна помилки не косметична: блокується ВЕСЬ скрипт першого кадру. У
 * `teatralo4ka` це 2026-08-23 вимкнуло заставку з кулісами (без `data-splash`
 * CSS куліс не спрацьовував — лишався суцільний фон), у `DigitalWorkshop` —
 * анти-FOUC тему. Обидва проєкти на Linux були справні, тобто CI цього не бачив.
 *
 * Тримає інваріант `src/csp-hash.test.ts`.
 *
 * ## Чому тут `@type`, а не просто `const`
 *
 * `script-src` у SvelteKit типізований проти літерального `` `sha256-${string}` ``,
 * і один широкий `string` розширює ЦІЛИЙ масив директиви — падають і сусідні
 * рядки з адресами, яких ніхто не чіпав. До 2026-08-23 цього не було видно:
 * `svelte-check` дивиться на `src/`, а конфіг імпортували лише `scripts/` та
 * `e2e/`, які в перевірку не входять. Щойно його зажадав інваріант із `src/`
 * (`csp-hash.test.ts`), невідповідності виявилися — обидві латентні.
 *
 * @type {`sha256-${string}`}
 */
const inlineScriptHash: `sha256-${string}` = `sha256-${createHash('sha256').update(inlineScript.replace(/\r\n/g, '\n')).digest('base64')}`;

/**
 * Origin AI-проксі для `connect-src` — ВИВЕДЕНИЙ із тієї самої змінної, з якої
 * застосунок бере адресу проксі, а не вписаний рядком.
 *
 * Це не зручність. Доти `connect-src` у політиці не було зовсім, тобто
 * з'єднання не обмежувалися нічим (`default-src` тут теж немає, а без нього
 * фолбеку не існує). Коміт із телеметрією додав перелік із шести origin'ів
 * Google і Sentry — і тим самим уперше ЗАБОРОНИВ усе інше, зокрема власний
 * проксі, через який працює AI Job Matcher. Наслідок: чотири e2e-перевірки
 * `ai-matcher.spec.ts` не знаходили жодного елемента, бо запит гинув у CSP ще
 * до того, як Playwright встигав його підмінити, а в продакшні функція просто
 * не працювала б. Політику перевіряють по `build/index.html`, і саме цього не
 * було зроблено — при тому, що коментар нижче в цьому ж файлі про це й
 * попереджає.
 *
 * Тепер розійтися нічому: якщо змінна порожня, `isConfigured` у
 * `AiChatState.svelte.ts` вимикає функцію, і в політику нема чого додавати.
 * Якщо вона є — в політику їде рівно той origin, куди піде `fetch`.
 */
/**
 * Форма — та сама, що в `HostSource` усередині SvelteKit:
 * `${протокол}://${хост.із.точкою}`. Сам тип `Csp` пакет НЕ експортує
 * (перевірено `tsc`: «Namespace '@sveltejs/kit' has no exported member
 * 'Csp'»), тож літерал виписаний тут, а не імпортований.
 *
 * @type {`${string}://${string}.${string}`[]}
 */
const aiProxyOrigin: `${string}://${string}.${string}`[] = (() => {
	const raw = process.env.PUBLIC_AI_PROXY_URL?.trim();

	if (!raw) return [];

	try {
		return [
			new URL(raw).origin as `${string}://${string}.${string}`
		];
	} catch {
		throw new Error(`svelte.config.js: PUBLIC_AI_PROXY_URL="${raw}" не є адресою — CSP не може вивести origin`);
	}
})();

export default defineConfig({
	plugins: [
		sveltekit({
			preprocess: vitePreprocess(),
			version: { pollInterval: 60000 },
			// Типове `handleMissingId: 'fail'` повернуто навмисно. Стояло `'ignore'`,
			// і саме воно глушило найдорожчий дефект проєкту: бокове меню веде на
			// `#experience`, `#skills`, `#projects`, `#education`, `#other`, а секції
			// були обгорнуті в `{#await import(...)}` і в prerender не потрапляли
			// зовсім. Кравлер бачив п'ять посилань у нікуди на кожній із 44 сторінок і
			// мовчав саме через цей рядок.
			prerender: {},
			adapter: adapter({ fallback: '404.html' }),
			paths: {
				// (CUSTOM-DOMAIN-v8: origin і base міняються ОДНИМ комітом, інакше
				// адреси або подвоюються, або втрачають префікс). Літерал тут був
				// четвертою копією рядка `/CV`.
				base: (process.env.BASE_PATH ?? SITE_BASE) as '' | `/${string}`
			},
			csp: {
				mode: 'hash',
				directives: {
					'script-src': [
						'self',
						'https://fonts.googleapis.com',
						// gtag.js is injected at runtime by the analytics service; without
						// this the browser blocks it and analytics silently never starts.
						'https://www.googletagmanager.com',

						// Hash of the first-frame script in src/app.html — theme, then the
						// class that hides the native scrollbar. SvelteKit hashes only the
						// scripts it emits itself, so one living in the template has to be
						// listed here.
						//
						// Обчислюється вгорі цього файлу з самого app.html. Рядком тут
						// стояло значення, яке вже одного разу розійшлося зі скриптом і
						// заблокувало його у зібраному сайті; тепер розходитися нічому.
						inlineScriptHash
					],
					'style-src': ['self', 'unsafe-inline', 'https://fonts.googleapis.com'],
					'img-src': ['self', 'data:', 'https:'],
					'font-src': ['self', 'https://fonts.gstatic.com'],
					/*
					 * Перелік вичерпний, і кожен рядок тут мусить відповідати запиту,
					 * який застосунок СПРАВДІ робить. Origin'и Sentry звідси прибрані
					 * разом із мертвим блоком у `hooks.client.ts` (див. пояснення там):
					 * дозвіл на з'єднання, якого ніхто не встановлює, лише розширює
					 * поверхню політики й підказує, що трекінг ніби є.
					 */
					'connect-src': [
						'self',
						'https://www.googletagmanager.com',
						'https://*.google-analytics.com',
						'https://*.analytics.google.com',
						// Власний проксі — з `PUBLIC_AI_PROXY_URL` (див. вгорі файлу).
						// Порожній перелік, коли змінної немає: тоді й функція вимкнена.
						...aiProxyOrigin
					],
					'object-src': ['none'],
					'base-uri': ['self']
				}
			}
		})
	],
	define: { __APP_VERSION__: JSON.stringify(pkg.version) }
});
