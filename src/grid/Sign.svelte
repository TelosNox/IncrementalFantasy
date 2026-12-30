<script lang="ts" module>
  import type { Move } from './puzzles'

  export type SignId = 'slam' | 'yawn' | 'dazed' | 'twice' | 'drink' | 'nod' | 'asleep'
  /** What a boss does on its own. Spikes and a steel front are not among them: they are drawn around it, because they are about whoever hits it. */
  export const signOf = (now: Move, dazed: boolean, drinks = false): SignId | null =>
    now === 'slam' || now === 'yawn' || now === 'nod' || now === 'asleep' ? now : now === 'back' ? 'twice' : now === 'open' && drinks ? 'drink' : now === 'open' && dazed ? 'dazed' : null
</script>

<script lang="ts">
  // One small picture in the upper right corner of the boss. All of them have the same size and the same place, and none of them moves.
  let { id }: { id: SignId } = $props()
  const STAR = 'M0 -8L2.300 -2.300 8 0 2.300 2.300 0 8 -2.300 2.300 -8 0 -2.300 -2.300z'
</script>

<svg viewBox="0 0 48 48" aria-hidden="true">
  {#if id === 'slam'}
    <g transform="translate(-9.500 -11.500) scale(1.380)"><path d="M9 17q0-5 5-5h20q6 0 6 6v13q0 9-9 9H18q-9 0-9-9z" fill="#ff6f55" /><path d="M16.500 12v11M24 12v11M31.500 12v11M9 25h17q4 0 4 3.500T26 32h-6" fill="none" stroke="#7d2318" stroke-width="2.500" stroke-linecap="round" /></g>
  {:else if id === 'yawn'}
    <path d="M4 26h13v3.500L10 38h7.500v4H4v-3.500L11 30H4zM19 15h11v3.500L24.500 26H30v4H19v-3.500L25 19h-6zM33 6h10v3l-5 6.500h5V19H33v-3l5-6.500h-5z" fill="#c08cff" />
  {:else if id === 'dazed'}
    {#each [[10, 28, 1], [24, 15, 1.250], [38, 28, 1]] as [x, y, s] (x)}<path d={STAR} transform="translate({x} {y}) scale({s})" fill="#86f0ac" />{/each}
  {:else if id === 'twice'}
    <path d="M9 9h30q6 0 6 6v18q0 6-6 6H9q-6 0-6-6V15q0-6 6-6z" fill="#86f0ac" /><path d="M9 19l10 10M19 19L9 29M26 20q1-5 6-5 6 0 6 5 0 3-4 6l-7 6h12" fill="none" stroke="#12301f" stroke-width="3.500" />
  {:else if id === 'drink'}
    <path d="M20 4h8v11q7 3 7 11v15q0 3-3 3H16q-3 0-3-3V26q0-8 7-11z" fill="#86f0ac" /><path d="M19 3h10v6H19z" fill="#d99a5a" /><path d="M16 27h16v10H16z" fill="#fff6e2" />
  {:else}
    <path d="M30 6A19 19 0 1 0 43 32 16 16 0 0 1 30 6z" fill={id === 'asleep' ? '#86f0ac' : 'none'} stroke={id === 'asleep' ? 'none' : '#9fd4ff'} stroke-width="3" stroke-dasharray="6 4" />
  {/if}
</svg>

<style>
  svg { position: absolute; top: 0; right: 4px; width: 46px; height: 46px; filter: drop-shadow(0 1px 2px #000a); }
</style>
