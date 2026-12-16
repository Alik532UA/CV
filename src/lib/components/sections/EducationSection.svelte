<script lang="ts">
    import { GraduationCap } from "@lucide/svelte";
    import Section from "../ui/Section.svelte";
    import { t } from "#lib/controllers/I18nState.svelte.ts";
    import { educationData } from "#lib/data/education.ts";
</script>

<Section id="education" title={t.education.title}>
    {#snippet icon()}
        <GraduationCap size={22} />
    {/snippet}

    <div class="education-grid">
        {#each educationData as edu (edu.id)}
            <div class="edu-card glass card">
                <h3>{t.education.institutions[edu.institutionKey]}</h3>
                <span class="date">{edu.date}</span>
                <p>{t.education.descriptions[edu.descKey]}</p>
            </div>
        {/each}
    </div>
</Section>

<style>
    .education-grid {
        display: flex;
        flex-direction: column;
        gap: 20px;
    }

    .edu-card {
        padding: 25px;
    }

    .date {
        color: var(--accent-primary);
        font-weight: 600;
        font-size: 0.9rem;
        display: block;
        margin-bottom: 5px;
    }
</style>
