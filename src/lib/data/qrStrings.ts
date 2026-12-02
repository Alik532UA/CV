import type { Language } from "#lib/controllers/I18nState.svelte.ts";
import type { ContactMode } from "#lib/services/standMode.svelte.ts";

export interface QrStrings {
	title: string;
	subtitle: string;
	messengersLabel: string;
	close: string;
	modeLabel: string;
	modeOptions: Record<ContactMode, string>;
	modeHints: Record<ContactMode, string>;
	qrIconLabel: string;
}

const uk: QrStrings = {
	title: "Відкрити на іншому пристрої",
	subtitle: "Відскануйте QR-код камерою іншого пристрою, щоб відкрити резюме та написати у зручному месенджері",
	messengersLabel: "Або зв’яжіться з цього пристрою",
	close: "Закрити",
	modeLabel: "Режим кнопок зв’язку",
	modeOptions: {
		messengers: "Месенджери",
		adaptive: "Авто",
		qr: "QR-код"
	},
	modeHints: {
		messengers: "На всіх пристроях спочатку відкриваються месенджери, поруч є кнопка QR",
		adaptive: "На комп’ютері одразу відкривається QR-код, на телефоні — месенджери",
		qr: "На всіх пристроях одразу відкривається QR-код (режим стенда)"
	},
	qrIconLabel: "QR-код для іншого пристрою"
};

const en: QrStrings = {
	title: "Open on another device",
	subtitle: "Scan the QR code with another device’s camera to open this CV and reach out in your preferred app",
	messengersLabel: "Or contact from this device",
	close: "Close",
	modeLabel: "Contact button mode",
	modeOptions: {
		messengers: "Messengers",
		adaptive: "Auto",
		qr: "QR code"
	},
	modeHints: {
		messengers: "Always opens messengers directly with a QR button on all devices",
		adaptive: "Opens QR code first on desktop, messengers on mobile",
		qr: "Always opens QR code first on all devices (demo stand mode)"
	},
	qrIconLabel: "QR code for another device"
};

export function getQrStrings(lang: Language): QrStrings {
	return lang === "uk" ? uk : en;
}
