<script lang="ts">
  import { MARBLES, type MarbleId } from './puzzles'

  let { id, size = 30 }: { id?: MarbleId; size?: number } = $props()
</script>

<i class:none={!id} style:--c={id ? MARBLES[id].color : '#241a40'} style:width="{size}px" style:height="{size}px"></i>

<style>
  i { display: inline-block; flex: none; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff 0 12%, var(--c) 34%, color-mix(in srgb, var(--c) 55%, #000)); }
  .none { background: var(--c); border: 2px dashed var(--line); }
</style>
