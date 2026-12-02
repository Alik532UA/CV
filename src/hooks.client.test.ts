import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * ERROR-HANDLING-v8 § 2.4 — гачок неперехоплених помилок клієнта.
 *
 * **Чому цей файл замінив `sentry-canon.test.ts`.** Той читав
 * `src/hooks.client.ts` як РЯДОК і перевіряв, що в ньому трапляються підрядки
 * `beforeSend`, `ignoreErrors`, `authorization`. Такий тест зелений над
 * будь-яким мертвим кодом — він і був зелений над блоком Sentry, який не міг
 * виконатися в принципі (пакета немає в залежностях). Перевірка наявності
 * тексту закриває пункт канону, нічого не перевіривши.
 *
 * Тут перевіряється ПОВЕДІНКА, і насамперед та її частина, яку вже одного разу
 * зняли мовчки: `if (status === 404) return`. Без нього кожна помилкова адреса
 * крутить `errorCount` і фарбує службове табло червоним — тобто сигнал «щось
 * зламалося» починає означати «хтось помилився посиланням», і помітити це можна
 * лише за скаргою.
 *
 * Зворотний експеримент: прибрати рядок із гачка — падає перша перевірка.
 */

const logError = vi.fn();
vi.mock('#lib/services/logService.svelte.ts', () => ({
	logService: { error: (...args: unknown[]) => logError(...args) }
}));

const event = { url: new URL('https://example.com/CV/uk/') } as never;

describe('handleError клієнта', () => {
	beforeEach(() => {
		logError.mockClear();
	});

	const call = async (kind: 'framework' | 'app' | 'unknown', error: unknown) => {
		const { handleError } = await import('./hooks.client');
		return handleError({ kind, error, event } as never);
	};

	it('404 НЕ потрапляє ні в журнал, ні в лічильник помилок', async () => {
		const result = await call('framework', { status: 404, message: 'Not Found' });

		expect(logError, 'помилкова адреса — не збій застосунку').not.toHaveBeenCalled();
		expect(result, 'повернення значення намалювало б сторінку помилки як збій').toBeUndefined();
	});

	it('справжня помилка потрапляє в журнал разом зі шляхом', async () => {
		await call('unknown', new Error('boom'));

		expect(logError).toHaveBeenCalledTimes(1);
		const [category, line] = logError.mock.calls[0] as [string, string];
		expect(category).toBe('app');
		expect(line).toContain('/CV/uk/');
		expect(line).toContain('boom');
	});

	it('відвідувачу віддається узагальнений текст, а не повідомлення рантайму', async () => {
		const result = await call('unknown', new Error('Cannot read properties of undefined'));

		expect(result?.message).toBeTruthy();
		expect(
			result?.message,
			'текст рантайму нічого не пояснює відвідувачу, зате показує нутрощі застосунку'
		).not.toContain('Cannot read properties');
	});

	it('не-Error теж переживає нормалізацію, а не падає всередині гачка', async () => {
		await expect(call('unknown', 'рядок замість Error')).resolves.toBeTruthy();
		expect(logError.mock.calls[0]?.[1]).toContain('рядок замість Error');
	});
});
