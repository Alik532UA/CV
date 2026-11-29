import { SvelteURL } from "svelte/reactivity";

/** Query parameters that must not leak into a QR code scanned on another device. */
const STRIPPED_PARAMS = ["stand", "debug", "hotkeys"] as const;

/**
 * Builds the target URL for the QR code from the current address, preserving
 * language and section hash while stripping stand/debug service parameters.
 */
export function buildQrTargetUrl(rawUrl: string): string {
	try {
		const url = new SvelteURL(rawUrl);
		for (const param of STRIPPED_PARAMS) {
			url.searchParams.delete(param);
		}
		return url.toString();
	} catch {
		return rawUrl;
	}
}
