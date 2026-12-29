<script lang="ts">
  // What a station delivers to the next one.
  import type { StationId } from './content'
  import { art } from './draw'

  let { from, size = 22 }: { from: StationId; size?: number } = $props()
  const PIC: Partial<Record<StationId, string>> = { forge: 'sword', fort: 'egg', ranch: 'choco_milk', stage: 'cap' }
</script>

{#if PIC[from]}
  <img src={art(PIC[from]!)} alt="" style:height="{from === 'stage' ? size * 0.5 : size}px" />
{:else if from === 'raid'}
  <i class="orb" style:width="{size * 0.8}px" style:height="{size * 0.8}px"></i>
{:else}
  <i class="cloth" style:width="{size}px" style:height="{size * 0.6}px"></i>
{/if}

<style>
  img, i { display: inline-block; vertical-align: middle; }
  .orb { border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff 0 14%, #58d98c 34%, #2f8f5b); }
  .cloth { background: linear-gradient(#f07f98 35%, #d24b6a 35%); border-radius: 2px; }
</style>
