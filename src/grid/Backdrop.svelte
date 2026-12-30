<script lang="ts">
  // The room behind the board of a task. Painted once, nothing in it moves.
  import { onCanvas } from '../journey/draw'
  import { AROUND } from './stages'

  /** The size of the board. The room goes on around it. */
  let { width, height, paint }: { width: number; height: number; paint: () => void } = $props()
  let canvas: HTMLCanvasElement
  const view = $derived({ left: -AROUND.x, top: -AROUND.y, width: width + 2 * AROUND.x, height: height + 2 * AROUND.y })
  $effect(() => onCanvas(canvas.getContext('2d')!, view, paint))
</script>

<canvas bind:this={canvas} width={view.width} height={view.height} style:left="{view.left}px" style:top="{view.top}px" aria-hidden="true"></canvas>

<style>
  canvas { position: absolute; pointer-events: none; image-rendering: pixelated; }
</style>
