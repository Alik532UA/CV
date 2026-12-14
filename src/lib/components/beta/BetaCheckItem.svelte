<script lang="ts">
	import { BETA_UI, type BetaCheck } from "#lib/data/betaChecklist.ts";
	import { betaChecklist, type Vote } from "#lib/controllers/BetaChecklistState.svelte.ts";

	/**
	 * Один пункт чеклиста: категорія, текст, кроки, файл тесту й чотири кнопки відповіді.
	 * Усі видимі рядки приходять із `#lib/data/betaChecklist` (без кирилиці у `.svelte`).
	 */
	interface Props {
		check: BetaCheck;
		lang: "uk" | "en";
	}

	let { check, lang }: Props = $props();

	const VOTES: readonly Vote[] = ["ok", "fail", "unclear", "skip"];
	const slug = (id: string) => id.replace(/_/g, "-");

	const mark = $derived(betaChecklist.markOf(check.id));
	const tid = $derived(slug(check.id));
</script>

<li
	class="beta-item"
	class:negative={check.negative}
	class:beta-item--marked={mark !== undefined}
	class:beta-item--ok={mark?.vote === "ok"}
	class:beta-item--fail={mark?.vote === "fail"}
	class:beta-item--unclear={mark?.vote === "unclear"}
	class:beta-item--skip={mark?.vote === "skip"}
	data-testid="beta-check-{tid}-item"
>
	<p class="beta-category" data-testid="beta-check-{tid}-category-text">
		{check.category[lang]}
	</p>
	<p class="beta-text" data-testid="beta-check-{tid}-text">
		{check.text[lang]}
	</p>

	{#if check.steps}
		<ol class="beta-steps" data-testid="beta-check-{tid}-steps-list">
			{#each check.steps[lang] as step, index (index)}
				<li>{step}</li>
			{/each}
		</ol>
	{/if}

	{#if check.coverage === "covered" && check.test}
		<p class="beta-test">
			{BETA_UI.coveredBy[lang]} <code>{check.test}</code>
		</p>
	{/if}

	<div class="beta-votes">
		{#each VOTES as vote (vote)}
			<button
				type="button"
				class="vote vote-{vote}"
				class:chosen={mark?.vote === vote}
				aria-pressed={mark?.vote === vote}
				onclick={() => betaChecklist.vote(check.id, vote)}
				data-testid="beta-vote-{tid}-{vote}-btn"
			>
				{BETA_UI.vote[vote][lang]}
			</button>
		{/each}
	</div>

	{#if betaChecklist.isStale(check.id)}
		<p class="beta-stale" data-testid="beta-check-{tid}-stale-hint">
			{BETA_UI.staleMark[lang]}
		</p>
	{/if}
</li>

<style>
	.beta-item {
		--vote-ok: light-dark(#15803d, #22c55e);
		--vote-fail: light-dark(#dc2626, #ef4444);
		--vote-unclear: light-dark(#b45309, #fbbf24);
		--vote-skip: light-dark(#0284c7, #38bdf8);
		counter-increment: beta;
		position: relative;
		padding: 14px 16px 14px 46px;
		border: 1px solid var(--border-color);
		border-radius: 14px;
		background: var(--panel-bg);
	}
	.beta-item--marked { border-width: 2px; }
	.beta-item--ok { border-color: var(--vote-ok); }
	.beta-item--fail { border-color: var(--vote-fail); }
	.beta-item--unclear { border-color: var(--vote-unclear); }
	.beta-item--skip { border-color: var(--vote-skip); }

	.beta-item::before {
		content: counter(beta);
		position: absolute;
		inset-inline-start: 16px;
		top: 14px;
		color: var(--text-secondary);
		font-weight: 700;
	}

	/* Межа помітна не лише кольором: рамка товща і штрихова (ACCESSIBILITY § 6). */
	.beta-item.negative {
		border-width: 2px;
		border-style: dashed;
	}

	.beta-category {
		margin: 0 0 4px;
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--text-secondary);
	}

	.beta-text {
		margin: 0 0 12px;
		color: var(--text-primary);
		line-height: 1.5;
	}

	.beta-steps {
		margin: 0 0 12px;
		padding-inline-start: 20px;
		color: var(--text-secondary);
		font-size: 0.9rem;
		line-height: 1.5;
	}
	.beta-steps li + li {
		margin-top: 4px;
	}

	.beta-test {
		margin: 0 0 12px;
		font-size: 0.8rem;
		color: var(--text-secondary);
	}

	.beta-votes {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		align-items: center;
	}

	.vote {
		min-height: 44px;
		padding: 8px 14px;
		border-radius: 10px;
		border: 1px solid var(--border-color);
		background: var(--panel-bg);
		color: var(--text-primary);
		font-family: inherit;
		font-size: 0.9rem;
		cursor: pointer;
	}
	.vote-ok {
		background: color-mix(in srgb, var(--panel-bg), var(--vote-ok) 8%);
		border-color: color-mix(in srgb, var(--border-color), var(--vote-ok) 35%);
	}
	.vote-fail {
		background: color-mix(in srgb, var(--panel-bg), var(--vote-fail) 8%);
		border-color: color-mix(in srgb, var(--border-color), var(--vote-fail) 35%);
	}
	.vote-unclear {
		background: color-mix(in srgb, var(--panel-bg), var(--vote-unclear) 8%);
		border-color: color-mix(in srgb, var(--border-color), var(--vote-unclear) 35%);
	}
	.vote-skip {
		background: color-mix(in srgb, var(--panel-bg), var(--vote-skip) 8%);
		border-color: color-mix(in srgb, var(--border-color), var(--vote-skip) 35%);
	}
	.vote.chosen {
		border-width: 4px;
		font-weight: 700;
	}
	.vote-ok.chosen {
		border-color: var(--vote-ok);
		background: color-mix(in srgb, var(--panel-bg), var(--vote-ok) 18%);
	}
	.vote-fail.chosen {
		border-color: var(--vote-fail);
		background: color-mix(in srgb, var(--panel-bg), var(--vote-fail) 18%);
	}
	.vote-unclear.chosen {
		border-color: var(--vote-unclear);
		background: color-mix(in srgb, var(--panel-bg), var(--vote-unclear) 18%);
	}
	.vote-skip.chosen {
		border-color: var(--vote-skip);
		background: color-mix(in srgb, var(--panel-bg), var(--vote-skip) 18%);
	}
	.vote.chosen.vote-ok {
		color: var(--vote-ok);
	}
	.vote.chosen.vote-fail {
		color: var(--vote-fail);
	}
	.vote.chosen.vote-unclear {
		color: var(--vote-unclear);
	}
	.vote.chosen.vote-skip {
		color: var(--vote-skip);
	}

	.beta-stale {
		margin: 10px 0 0;
		font-size: 0.8rem;
		color: var(--score-low);
	}
</style>
