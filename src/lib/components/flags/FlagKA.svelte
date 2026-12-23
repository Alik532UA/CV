<script lang="ts">
	import type { SVGAttributes } from 'svelte/elements';

	// Прапор буває на сторінці двічі, а id має бути один.
	const uid = $props.id();
	let rest: SVGAttributes<SVGSVGElement> = $props();
</script>

<!-- Flag of Georgia — the five-cross flag. -->
<svg
    width="32"
    height="24"
    viewBox="0 0 30 20"
    preserveAspectRatio="xMidYMid meet"
    {...rest}
>
    <g fill="#f00">
        <path fill="#fff" d="m0 0h30v20H0z"/>
        <path d="m13 0h4v20h-4zM0 8h30v4H0z"/>
        <g id="{uid}-ka-c">
        <g id="{uid}-ka-b">
        <path id="{uid}-ka-a" d="m5.7968 1.954a5.4 5.4 0 0 0 1.4064 0 10.4 10.4 0 0 0 0 4.092 5.4 5.4 0 0 0-1.4064 0 10.4 10.4 0 0 0 0-4.092z"/>
        <use transform="rotate(90,6.5,4)" href="#{uid}-ka-a"/>
        </g>
        <use x="17" href="#{uid}-ka-b"/>
        </g>
        <use y="12" href="#{uid}-ka-c"/>
    </g>
</svg>
