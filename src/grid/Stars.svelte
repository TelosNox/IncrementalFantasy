<script lang="ts">
  let { n, of = 3, size = 15 }: { n: number; of?: number; size?: number } = $props()
</script>

<span style:font-size="{size}px" aria-label="{n} of 3 stars{of > n ? `, ${of} possible with this group` : ''}">{#each [1, 2, 3] as i (i)}<i class:lit={i <= n} class:could={i > n && i <= of}>{i > n && i <= of ? '☆' : '★'}</i>{/each}</span>

<style>
  span { white-space: nowrap; line-height: 1; }
  i { font-style: normal; color: #4d3f74; }
  .could { color: var(--gold); }
  .lit { color: var(--gold); }
</style>
