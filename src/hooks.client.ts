import type { HandleClientError } from '@sveltejs/kit/hooks';
import { logService } from '#lib/services/logService.svelte.ts';
import { errorToMessageKey } from '#lib/errors/index.ts';

/**
 * Неперехоплені помилки клієнта (ERROR-HANDLING-v8 § 2.4).
 *
 * До появи цього файлу помилка, яку не спіймали в місці виникнення, зникала
 * безслідно: SvelteKit показував порожню сторінку помилки, а `logService` —
 * той самий, чий вміст копіює кнопка в інтерфейсі — про неї не знав. Тобто
 * єдиний спосіб дізнатися про збій у відвідувача полягав у тому, щоб він сам
 * відкрив консоль браузера.
 *
 * У SvelteKit 3 гачок отримує також очікувані помилки (`kind: 'app' | 'framework' | 'unknown'`).
 * Перевірка 404 нижче — захист, щоб у журналі не з'являвся шум від помилкової
 * адреси: без неї кожна 404 крутила б `errorCount` і фарбувала службове табло
 * червоним, тобто сигнал «щось зламалося» означав би «хтось помилився посиланням».
 *
 * **Тут НЕМАЄ Sentry, і це рішення, а не пропуск.** Блок ініціалізації
 * `@sentry/sveltekit` тут стояв і не працював жодного разу: пакет у
 * залежностях відсутній, тож імпорт писався через змінну з `@vite-ignore`,
 * аби збірка не впала на нерозв'язному модулі. У браузері голий специфікатор
 * не резолвиться в принципі, а `.catch(() => null)` ковтав це мовчки. DSN при
 * цьому не заданий ніде — навіть у `.env.example`. OBSERVABILITY-v8 має
 * «Пріоритет: optional» і «Скіп-якщо: хобі-проєкт без активних
 * користувачів», тож правильна відповідь тут — не імітувати трекінг, а не
 * мати його. Місце збору звітів — `logService` і кнопка копіювання.
 */
export const handleError: HandleClientError = ({ kind, error, event }) => {
	if (kind !== 'unknown' && error.status === 404) return;

	const normalized =
		error instanceof Error
			? error
			: new Error(kind === 'unknown' ? String(error) : error.message);
	const key = errorToMessageKey(error);
	logService.error(
		'app',
		`Unhandled client error at ${event?.url?.pathname ?? 'unknown route'} (${key}): ${normalized.message}`
	);

	/*
	 * Повертається УЗАГАЛЬНЕНЕ повідомлення, а не `error.message`: текст
	 * рантайму («Cannot read properties of undefined») відвідувачу нічого не
	 * пояснює, зате показує нутрощі застосунку.
	 */
	return { message: 'Something went wrong. Try reloading the page.' };
};
