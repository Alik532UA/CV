export const SCHEME = {
	light: "only light",
	dark: "dark"
} as const;

export const THEME_KEY = "theme";

export function themeFirstFrame(storagePrefix: string): string {
	return JSON.stringify({ key: storagePrefix + THEME_KEY, scheme: SCHEME });
}
