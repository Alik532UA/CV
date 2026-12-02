<script lang="ts">
	import { language } from "#lib/controllers/I18nState.svelte.ts";
	import { getQrStrings } from "#lib/data/qrStrings.ts";
	import { standMode } from "#lib/services/standMode.svelte.ts";

	interface Props {
		className?: string;
		testid: string;
		circleSize?: number;
		iconSize?: number;
	}

	let {
		className = "",
		testid,
		circleSize = 26,
		iconSize = 16
	}: Props = $props();

	let qrStrings = $derived(getQrStrings(language.current));
</script>

<button
	type="button"
	class="qr-trigger-btn {className}"
	style="--qr-circle-size: {circleSize}px"
	aria-label={qrStrings.qrIconLabel}
	title={qrStrings.qrIconLabel}
	data-testid={testid}
	onclick={() => standMode.openModal()}
>
	<span class="qr-icon-circle" aria-hidden="true">
		<svg
			width={iconSize}
			height={iconSize}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<rect width="5" height="5" x="3" y="3" rx="1" />
			<rect width="5" height="5" x="16" y="3" rx="1" />
			<rect width="5" height="5" x="3" y="16" rx="1" />
			<path d="M21 16h-3a2 2 0 0 0-2 2v3" />
			<path d="M21 21v.01" />
			<path d="M12 7v3a2 2 0 0 1-2 2H7" />
			<path d="M3 12h.01" />
			<path d="M12 3h.01" />
			<path d="M12 16v.01" />
			<path d="M16 12h1" />
		</svg>
	</span>
</button>

<style>
	.qr-trigger-btn {
		background: transparent;
		cursor: pointer;
	}

	.qr-icon-circle {
		width: var(--qr-circle-size, 26px);
		height: var(--qr-circle-size, 26px);
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		border: 1px solid rgba(255, 255, 255, 0.35);
		background: rgba(255, 255, 255, 0.16);
		backdrop-filter: blur(6px);
		-webkit-backdrop-filter: blur(6px);
	}
</style>
