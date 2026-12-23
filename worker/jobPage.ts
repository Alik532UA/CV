/**
 * Текст вакансії за посиланням.
 *
 * Не прочиталася — `null`, і модель НЕ питаємо. Доти замість тексту їй ішло саме
 * посилання, і вона чемно вигадувала відсоток збігу для сторінки, якої не бачила.
 */

const FETCH_TIMEOUT_MS = 8_000;
const MAX_TEXT_CHARS = 8_000;
/** Сторінка завантажується в пам'ять воркера, тож без межі це чужий важіль. */
const MAX_PAGE_BYTES = 2_000_000;
/** Коротше — це заглушка: «увімкніть JavaScript», «доступ заборонено». */
const MIN_TEXT_CHARS = 100;

/** Адреса, якщо ввід — ЛИШЕ посилання. Текст, у якому є посилання, — це текст. */
export function asLink(input: string): string | null {
	const text = input.trim();
	if (/^[a-z][a-z\d+.-]*:\/\/\S+$/i.test(text)) return text;
	return /^www\.\S+$/i.test(text) ? `https://${text}` : null;
}

export async function readJobPage(link: string): Promise<string | null> {
	try {
		const url = new URL(link);
		if (url.protocol !== "http:" && url.protocol !== "https:") return null;

		const res = await fetch(url.toString(), {
			headers: {
				"User-Agent":
					"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
				Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
			},
			signal: AbortSignal.timeout(FETCH_TIMEOUT_MS)
		});
		// PDF чи картинка як текст — це шум, з якого модель теж щось «прочитає».
		const type = res.headers.get("Content-Type") ?? "text/html";
		if (!res.ok || !/^text\/|xml|json/i.test(type)) {
			await res.body?.cancel();
			return null;
		}

		// `|$` — тег, обрізаний межею розміру, теж викидаємо до кінця.
		const text = (await readLimited(res))
			.replace(/<script\b[^<]*>([\s\S]*?)(<\/script>|$)/gi, "")
			.replace(/<style\b[^<]*>([\s\S]*?)(<\/style>|$)/gi, "")
			.replace(/<[^>]+>/g, " ")
			.replace(/\s+/g, " ")
			.trim();

		return text.length > MIN_TEXT_CHARS ? text.slice(0, MAX_TEXT_CHARS) : null;
	} catch {
		return null;
	}
}

async function readLimited(res: Response): Promise<string> {
	if (!res.body) return "";
	const reader = res.body.getReader();
	const decoder = new TextDecoder();
	let text = "";
	let bytes = 0;
	while (bytes < MAX_PAGE_BYTES) {
		const { done, value } = await reader.read();
		if (done) return text + decoder.decode();
		bytes += value.byteLength;
		text += decoder.decode(value, { stream: true });
	}
	await reader.cancel();
	return text;
}
