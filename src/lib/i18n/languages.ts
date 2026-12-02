/**
 * "en" is British English and "en-us" American. The region subtag is lowercase
 * because this doubles as the URL segment, and /CV/en-us/ has to resolve on
 * case-sensitive static hosting — `bcp47()` in i18n/routing spells it back the
 * canonical way for `lang` and `hreflang` attributes.
 */
export type Language =
	| 'en'
	| 'en-us'
	| 'uk'
	| 'ja'
	| 'es'
	| 'fr'
	| 'pt'
	| 'it'
	| 'de'
	| 'nl'
	| 'be'
	| 'pl'
	| 'cs'
	| 'sk'
	| 'bg'
	| 'hr'
	| 'sl'
	| 'mk'
	| 'ro'
	| 'sv'
	| 'no'
	| 'da'
	| 'is'
	| 'ca'
	| 'fi'
	| 'el'
	| 'ga'
	| 'cy'
	| 'et'
	| 'lv'
	| 'lt'
	| 'crh'
	| 'ka'
	| 'sq'
	| 'ko'
	| 'tr'
	| 'he'
	| 'mt'
	| 'chk'
	| 'pon'
	| 'kos'
	| 'yap';

export const SUPPORTED_LANGUAGES: readonly Language[] = [
	'en',
	'en-us',
	'uk',
	'ja',
	'es',
	'fr',
	'pt',
	'it',
	'de',
	'nl',
	'be',
	'pl',
	'cs',
	'sk',
	'bg',
	'hr',
	'sl',
	'mk',
	'ro',
	'sv',
	'no',
	'da',
	'is',
	'ca',
	'fi',
	'el',
	'ga',
	'cy',
	'et',
	'lv',
	'lt',
	'crh',
	'ka',
	'sq',
	'ko',
	'tr',
	'he',
	'mt',
	'chk',
	'pon',
	'kos',
	'yap'
];

export function isLanguage(value: string | null | undefined): value is Language {
	return !!value && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}
