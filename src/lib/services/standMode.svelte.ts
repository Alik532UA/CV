import { browser } from "$app/environment";
import { storage } from "./storage";

export type ContactMode = "messengers" | "adaptive" | "qr";

/** Storage key without prefix; the storage facade prepends `cv-svelte_`. */
const STORAGE_KEY = "standMode";

/**
 * Returns whether the current device is mobile / touch / narrow viewport.
 * In `adaptive` mode these devices open messengers directly, while desktop
 * devices with a mouse open the QR modal first.
 */
export function isMobileOrTouchDevice(): boolean {
	if (!browser) return false;
	const hasCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
	return hasCoarsePointer || window.innerWidth <= 768;
}

function parseStoredMode(raw: string | null): ContactMode {
	if (raw === "messengers" || raw === "0") return "messengers";
	if (raw === "qr" || raw === "1") return "qr";
	return "adaptive";
}

class StandModeState {
	/**
	 * Contact link behaviour:
	 * - `messengers`: messengers everywhere + QR trigger button
	 * - `adaptive` (default): QR modal first on desktop, messengers + QR button on mobile
	 * - `qr`: QR modal everywhere (demo stand mode)
	 */
	mode = $state<ContactMode>("adaptive");
	modalOpen = $state(false);

	constructor() {
		if (browser) {
			this.mode = parseStoredMode(storage.get(STORAGE_KEY));
		}
	}

	/** Whether clicking a contact link should intercept and open the QR modal. */
	get enabled(): boolean {
		if (this.mode === "qr") return true;
		if (this.mode === "messengers") return false;
		return !isMobileOrTouchDevice();
	}

	/**
	 * Applies `?stand=` (`messengers` | `adaptive` | `qr` | `1` | `0`) from the URL
	 * and persists the choice in `localStorage`.
	 */
	applyParam(value: string | null): void {
		if (value === "1" || value === "qr") this.setMode("qr");
		else if (value === "0" || value === "messengers") this.setMode("messengers");
		else if (value === "adaptive") this.setMode("adaptive");
	}

	setMode(mode: ContactMode): void {
		this.mode = mode;
		storage.set(STORAGE_KEY, mode);
	}

	openModal(): void {
		this.modalOpen = true;
	}

	closeModal(): void {
		this.modalOpen = false;
	}

	/**
	 * Intercepts a click on a contact link: when QR priority is active
	 * (`qr`, or `adaptive` on desktop), opens the QR modal instead of navigating.
	 */
	handleContactClick(event: MouseEvent): boolean {
		if (!this.enabled) return false;
		if (
			event.metaKey ||
			event.ctrlKey ||
			event.shiftKey ||
			event.altKey ||
			(event.button !== undefined && event.button !== 0)
		) {
			return false;
		}
		event.preventDefault();
		event.stopPropagation();
		this.openModal();
		return true;
	}
}

export const standMode = new StandModeState();
