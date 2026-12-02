<script lang="ts">
    import { X } from "@lucide/svelte";
    import { t } from "#lib/controllers/I18nState.svelte.ts";
    import { fade, scale } from "svelte/transition";
    import { onMount, tick } from "svelte";

    import type { Snippet } from "svelte";
    import type { HTMLAttributes } from "svelte/elements";

    interface Props extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'onclose'> {
        show: boolean;
        title?: string;
        titleSnippet?: Snippet;
        children: Snippet;
        onclose?: () => void;
    }

    let { 
        show = $bindable(), 
        title,
        titleSnippet,
        children,
        onclose,
        ...restProps
    }: Props = $props();

    let modalRef: HTMLDivElement | undefined = $state();
    let previouslyFocused: HTMLElement | null = null;

    /**
     * Ідентифікатор заголовка — від `$props.id()`, а не сталим рядком.
     *
     * Сталий рядок працює рівно доти, доки модалка на сторінці одна. Тут вона
     * не одна: `pdfModal.isOpen` і `aiChat.isOpen` — незалежні стани, тож
     * обидві можуть бути відкриті водночас, і тоді на сторінці два елементи з
     * однаковим `id`. `aria-labelledby` у такому разі резолвиться в ПЕРШИЙ —
     * друга модалка називає себе заголовком чужої. Помилки не буде ніде: ні в
     * типах, ні в збірці, ні в axe (він бачить лише стан одразу після
     * завантаження, коли відкрито щонайбільше одну).
     *
     * `$props.id()` дає значення, унікальне на екземпляр і стабільне між
     * сервером і клієнтом — на відміну від лічильника чи `Math.random()`, які
     * розходяться між SSR і гідрацією (SVELTE-CORE-v8 § 1.7,
     * ACCESSIBILITY-v8 § 4.2.1).
     */
    const titleId = $props.id();

    function close() {
        show = false;
        onclose?.();
    }

    function handleKeydown(e: KeyboardEvent) {
        if (!show) return;

        if (e.key === "Escape") {
            close();
        }

        if (e.key === "Tab" && modalRef) {
            const focusableElements = modalRef.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            const firstElement = focusableElements[0] as HTMLElement;
            const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

            if (e.shiftKey) {
                if (document.activeElement === firstElement) {
                    lastElement.focus();
                    e.preventDefault();
                }
            } else {
                if (document.activeElement === lastElement) {
                    firstElement.focus();
                    e.preventDefault();
                }
            }
        }
    }

    $effect(() => {
        if (show) {
            previouslyFocused = document.activeElement as HTMLElement;
            tick().then(() => {
                const firstFocusable = modalRef?.querySelector(
                    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                ) as HTMLElement;
                firstFocusable?.focus();
            });
            document.body.style.overflow = 'hidden';
        } else {
            previouslyFocused?.focus();
            document.body.style.overflow = '';
        }
    });

    onMount(() => {
        window.addEventListener("keydown", handleKeydown);
        return () => {
            window.removeEventListener("keydown", handleKeydown);
            document.body.style.overflow = '';
        };
    });
</script>

{#if show}
    <!-- Обґрунтування: тло — це поверхня «клікнути повз, щоб закрити», а не
         елемент керування. Клавіатурний еквівалент у неї вже є, і кращий:
         Escape, який ловить handleKeydown на window вище. Дати тлу role і
         tabindex означало б поставити в порядок табуляції зупинку, яка нічого
         не робить, і оголосити читалці елемент, якого для неї не існує
         (ACCESSIBILITY-v8 § 10.5). -->
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
        class="modal-backdrop"
        onclick={close}
        transition:fade={{ duration: 200 }}
    >
        <div
            bind:this={modalRef}
            class="modal-content glass card"
            onclick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title || titleSnippet ? titleId : undefined}
            tabindex="-1"
            transition:scale={{ duration: 200, start: 0.95 }}
            {...restProps}
        >
            <button
                type="button"
                class="close-btn"
                onclick={close}
                aria-label={t.common.close}
                aria-keyshortcuts="Escape"
                data-testid="base-modal-close-btn"
            >
                <X size={24} />
            </button>

            {#if titleSnippet}
                <h3 id={titleId}>
                    {@render titleSnippet()}
                </h3>
            {:else if title}
                <h3 id={titleId}>{title}</h3>
            {/if}

            <div class="modal-body">
                {@render children()}
            </div>
        </div>
    </div>
{/if}

<style>
    .modal-backdrop {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        /* `dvh` окремим рядком, а не замість `100%`: на мобільних висота
           змінюється разом зі згортанням панелі браузера, і без цього нижня
           частина модалки лишається під нею. Той самий прийом уже вживаний у
           HeaderSection. Старі браузери просто ігнорують цей рядок. */
        height: 100dvh;
        background: rgba(0, 0, 0, 0.6);
        backdrop-filter: blur(8px);
        z-index: 2000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        box-sizing: border-box;
    }

    /*
     * Картка СТИСКАЄТЬСЯ під висоту екрана, а не прокручується.
     *
     * Доти тут не було ні `max-height`, ні фіксованих пропорцій: бекдроп
     * центрує вміст флексбоксом, тож картка, вища за екран, вилазила в ОБИДВА
     * боки — і `close-btn` із `position: absolute; top: 10px` опинялася над
     * видимою областю. На телефоні з невисоким екраном вікно ставало
     * незакривабельним нічим, окрім Escape або тапу по тлу.
     *
     * Відступи задані через `clamp(… , dvh, …)`, тобто ростуть із висотою
     * вікна й тануть на низьких екранах. `dvh`, а не `vh`: на мобільних висота
     * змінюється разом зі згортанням панелі браузера.
     *
     * `overflow-y: auto` на тілі лишається СТРАХОВКОЮ, а не механізмом. При
     * розмірах, які трапляються на справжніх телефонах, вміст уміщається без
     * неї — але якщо колись не вмістить (дуже низький ландшафт, величезний
     * системний шрифт), краще смуга прокрутки, ніж недосяжна кнопка.
     */
    .modal-content {
        position: relative;
        display: flex;
        flex-direction: column;
        max-height: 100%;
        background: var(--panel-bg);
        padding: clamp(16px, 3.2dvh, 40px);
        border-radius: 24px;
        max-width: 650px;
        width: 100%;
        border: 1px solid var(--border-color);
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        box-sizing: border-box;
    }

    .close-btn {
        position: absolute;
        top: 20px;
        right: 20px;
        background: none;
        border: none;
        color: var(--text-secondary);
        cursor: pointer;
        padding: 8px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10;
    }

    .close-btn:hover {
        background: var(--surface-hover);
        /* `--accent-on-tint`: сам акцент на підсвіченій поверхні світлої теми
           дає 4.28:1 (A11Y-CONTRAST-ALL-PAIRS). */
        color: var(--accent-on-tint);
    }

    h3 {
        color: var(--text-primary);
        /* Разом із padding картки: на низькому екрані заголовок віддає висоту
           вмісту, а не змушує вікно вилазити за межі. */
        margin-bottom: clamp(12px, 2.6dvh, 30px);
        font-size: clamp(1.15rem, 3.4dvh, 1.75rem);
        text-align: center;
        font-weight: 700;
        letter-spacing: -0.02em;
        flex-shrink: 0;
    }

    .modal-body {
        position: relative;
        overflow-y: auto;
        /*
         * Горизонталь — `clip`, і це не косметика.
         *
         * `overflow-y: auto` при `overflow-x: visible` браузер обчислює як
         * `overflow-x: auto`, тобто мовчки робить прокрутною й горизонталь.
         * Ширина картки тут дробова (335.2px через `clamp`), тож дитина з
         * `width: 100%` округлюється вгору й дає субпіксельне переповнення —
         * і з'являється зайва бокова смуга при нульовому вмісті за краєм.
         *
         * `clip` не створює прокрутного порту взагалі. Втратити тут нічого:
         * горизонтальна прокрутка в модальному вікні — завжди дефект, а не
         * спосіб дістатися вмісту.
         */
        overflow-x: clip;
        /* `min-height: 0` обов'язковий: без нього флекс-елемент не може стати
           меншим за свій вміст, і `overflow-y` не спрацьовує взагалі —
           картка знову виростає за межі екрана. */
        min-height: 0;
        /* Догортавши до краю, сторінка під модалкою не починає їхати. */
        overscroll-behavior: contain;
    }

    @media (max-width: 640px) {
        .modal-content {
            /* Горизонтальний відступ фіксований — по ширині місця вистачає
               завжди. Вертикальний лишається плавним: саме він визначає, чи
               вміститься вікно. */
            padding: clamp(14px, 2.8dvh, 30px) 20px;
        }

        /* Tucked into the corner, and the title starts below it. The title is
           centred, so at this width a long one ran under the button. Keeping
           the button inside the card rather than above it: the modal is close
           to full height here, and anything sitting above the card would be
           pushed off the top of the screen. */
        .close-btn {
            top: 10px;
            right: 10px;
        }

        h3 {
            /* Верхня межа нижча, ніж на десктопі, але правило те саме: розмір
               іде за висотою вікна, а не за фіксованим числом. */
            font-size: clamp(1.05rem, 3dvh, 1.4rem);
            margin-top: clamp(14px, 2.4dvh, 22px);
            margin-bottom: clamp(10px, 2dvh, 20px);
        }
    }
</style>
