<script lang="ts">
  // One line that explains something, the first time it comes up.
  let { text, count, next, does }: { text: string; count?: string; /** Goes on to the next line. */ next?: () => void; /** Whoever does what it says goes on, too, so nobody has to click here. */ does?: boolean } = $props()
  const last = $derived(!!count && new Set(count.split('/')).size === 1)
</script>

<p class="guide">{#if count}<b>{count}</b>{/if}<span>{text}</span>{#if next}<button class:go={!does} onclick={next}>{last ? 'Got it' : 'Next'}</button>{/if}</p>

<style>
  .guide { display: flex; align-items: center; gap: 11px; padding: 5px 6px 5px 12px; background: #17352a; border: 2px solid var(--life); border-radius: 8px; line-height: 1.3; font-size: 16px; text-align: left; }
  b { color: var(--life); font-variant-numeric: tabular-nums; }
  span { flex: 1; padding: 2px 0; }
  button { padding: 3px 12px; }
  @container stage (max-width: 820px) { .guide { font-size: 14.5px; gap: 9px; } }
</style>
