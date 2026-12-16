<script lang="ts">
	import { onDestroy, onMount, tick } from "svelte";
	import QRCode from "qrcode";
	import { Mail, X } from "@lucide/svelte";
	import { CONTACTS } from "#lib/config/contacts.ts";
	import { language, t } from "#lib/controllers/I18nState.svelte.ts";
	import { getQrStrings } from "#lib/data/qrStrings.ts";
	import { buildQrTargetUrl } from "#lib/services/qrUrl.ts";
	import { standMode } from "#lib/services/standMode.svelte.ts";
	import { handleEmailCopy } from "#lib/utils/emailCopy.ts";
	import IconLinkedIn from "#lib/components/icons/IconLinkedIn.svelte";
	import IconWhatsApp from "#lib/components/icons/IconWhatsApp.svelte";
	import IconTelegram from "#lib/components/icons/IconTelegram.svelte";
	import IconViber from "#lib/components/icons/IconViber.svelte";
	import StandModeSegmented from "./StandModeSegmented.svelte";

	/** Hold duration (ms) on the QR frame to toggle the hidden stand-mode menu. */
	const LONG_PRESS_MS = 750;

	const titleId = $props.id();
	const qrStrings = $derived(getQrStrings(language.current));

	let qrDataUrl = $state("");
	let showStandMenu = $state(false);
	let holdTimer: ReturnType<typeof setTimeout> | undefined;
	let modalRef: HTMLDivElement | undefined = $state();
	let previouslyFocused: HTMLElement | null = null;
	let previousOverflow = "";

	function focusableElements(): HTMLElement[] {
		if (!modalRef) return [];
		return Array.from(
			modalRef.querySelectorAll<HTMLElement>(
				'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
			)
		);
	}

	onMount(async () => {
		previouslyFocused = document.activeElement as HTMLElement | null;
		previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";

		await tick();
		focusableElements()[0]?.focus();

		const targetUrl = buildQrTargetUrl(window.location.href);
		try {
			const svg = await QRCode.toString(targetUrl, {
				type: "svg",
				margin: 2,
				width: 220,
				color: {
					dark: "#111827",
					light: "#ffffff"
				}
			});
			qrDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
		} catch {
			qrDataUrl = "";
		}
	});

	onDestroy(() => {
		clearHoldTimer();
		document.body.style.overflow = previousOverflow;
		previouslyFocused?.focus();
	});

	function clearHoldTimer() {
		if (holdTimer !== undefined) {
			clearTimeout(holdTimer);
			holdTimer = undefined;
		}
	}

	function handleQrPointerDown() {
		clearHoldTimer();
		holdTimer = setTimeout(() => {
			showStandMenu = !showStandMenu;
			holdTimer = undefined;
		}, LONG_PRESS_MS);
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === "Escape") {
			event.preventDefault();
			standMode.closeModal();
			return;
		}

		if (event.key === "Tab") {
			const items = focusableElements();
			if (items.length === 0) return;
			const first = items[0];
			const last = items[items.length - 1];

			if (event.shiftKey && document.activeElement === first) {
				last.focus();
				event.preventDefault();
			} else if (!event.shiftKey && document.activeElement === last) {
				first.focus();
				event.preventDefault();
			}
		}
	}
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -->
<div
	class="qr-backdrop"
	role="dialog"
	aria-modal="true"
	aria-labelledby={titleId}
	data-testid="qr-modal-overlay"
	tabindex="-1"
	bind:this={modalRef}
	onclick={(e) => {
		if (e.target === e.currentTarget) standMode.closeModal();
	}}
	onkeydown={handleKeydown}
>
	<div class="qr-card glass" data-testid="qr-modal-card">
		<button
			type="button"
			class="qr-close-btn"
			data-testid="qr-modal-close-btn"
			aria-label={qrStrings.close}
			onclick={() => standMode.closeModal()}
		>
			<X size={20} aria-hidden="true" />
		</button>

		<h2 id={titleId} class="qr-title">{qrStrings.title}</h2>
		<p class="qr-subtitle">{qrStrings.subtitle}</p>

		<!-- Hidden gesture for demo-stand admins: long-press on the QR toggles the
		     mode switcher; for visitors the frame is non-interactive, so no button
		     role is exposed (the switcher is also reachable via ?stand=). -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			class="qr-frame"
			data-testid="qr-code-container"
			onpointerdown={handleQrPointerDown}
			onpointerup={clearHoldTimer}
			onpointerleave={clearHoldTimer}
			onpointercancel={clearHoldTimer}
			oncontextmenu={(e) => e.preventDefault()}
		>
			{#if qrDataUrl}
				<img
					src={qrDataUrl}
					alt={qrStrings.title}
					class="qr-image"
					width="200"
					height="200"
					loading="eager"
					decoding="async"
				/>
			{/if}
		</div>

		{#if showStandMenu}
			<StandModeSegmented {qrStrings} />
		{/if}

		<div class="qr-messengers">
			<span class="qr-messengers-label">{qrStrings.messengersLabel}</span>
			<div class="qr-messengers-row">
				<a href={CONTACTS.linkedin} target="_blank" rel="noopener noreferrer" class="qr-social-link" aria-label="LinkedIn" title="LinkedIn">
					<IconLinkedIn size={20} />
				</a>
				<a href={CONTACTS.whatsapp} target="_blank" rel="noopener noreferrer" class="qr-social-link" aria-label="WhatsApp" title="WhatsApp">
					<IconWhatsApp size={20} />
				</a>
				<a href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer" class="qr-social-link" aria-label="Telegram" title="Telegram">
					<IconTelegram size={20} />
				</a>
				<a href={CONTACTS.viber} target="_blank" rel="noopener noreferrer" class="qr-social-link" aria-label="Viber" title="Viber">
					<IconViber size={20} />
				</a>
				<a
					href="mailto:{CONTACTS.email}"
					class="qr-social-link"
					aria-label={t.ui.email}
					title={t.ui.email}
					onclick={handleEmailCopy}
				>
					<Mail size={20} aria-hidden="true" />
				</a>
			</div>
		</div>
	</div>
</div>
<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	.qr-backdrop {
		position: fixed;
		inset: 0;
		z-index: 10000;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 20px;
		background: rgba(0, 0, 0, 0.55);
		-webkit-backdrop-filter: blur(8px);
		backdrop-filter: blur(8px);
	}

	.qr-card {
		position: relative;
		width: min(100%, 390px);
		padding: 28px 24px 24px;
		border-radius: 24px;
		background: var(--card-bg, rgba(20, 24, 34, 0.92));
		border: 1px solid var(--border-color, rgba(255, 255, 255, 0.16));
		color: var(--text-primary);
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		gap: 14px;
		box-shadow: 0 24px 60px rgba(0, 0, 0, 0.4);
	}

	.qr-close-btn {
		position: absolute;
		top: 14px;
		right: 14px;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		border: 1px solid var(--border-color, rgba(255, 255, 255, 0.16));
		background: var(--surface-subtle);
		color: var(--text-primary);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}

	.qr-title {
		margin: 0;
		font-size: 1.35rem;
		font-weight: 600;
		padding-inline: 36px;
	}

	.qr-subtitle {
		margin: 0;
		font-size: 0.95rem;
		line-height: 1.45;
		color: var(--text-secondary);
	}

	.qr-frame {
		width: 220px;
		height: 220px;
		padding: 10px;
		border-radius: 18px;
		background: #ffffff;
		display: flex;
		align-items: center;
		justify-content: center;
		user-select: none;
		-webkit-user-select: none;
		-webkit-touch-callout: none;
		touch-action: none;
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
	}

	.qr-frame .qr-image {
		width: 100%;
		height: 100%;
		display: block;
		pointer-events: none;
	}

	.qr-messengers {
		width: 100%;
		padding-top: 10px;
		border-top: 1px solid var(--border-color, rgba(255, 255, 255, 0.12));
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
	}

	.qr-messengers-label {
		font-size: 0.85rem;
		color: var(--text-secondary);
	}

	.qr-messengers-row {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12px;
	}

	.qr-social-link {
		width: 44px;
		height: 44px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 12px;
		border: 1px solid var(--border-color);
		color: var(--text-secondary);
		transition: transform 0.2s ease, color 0.2s ease, border-color 0.2s ease;
	}

	.qr-social-link:hover {
		transform: scale(1.06);
		color: var(--accent-primary);
		border-color: var(--accent-primary);
	}
</style>
