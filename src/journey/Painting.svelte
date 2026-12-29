<script lang="ts">
  // One canvas that repaints itself while it is visible.
  import { onMount } from 'svelte'
  import { onCanvas, type View } from './draw'

  let { paint, view, scale = 2, still = false }: { paint: (t: number) => void; view: View; scale?: number; still?: boolean } = $props()
  let canvas: HTMLCanvasElement

  onMount(() => {
    const ctx = canvas.getContext('2d')!
    const from = performance.now()
    let frame = 0
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      onCanvas(ctx, view, () => paint(still ? 0 : (now - from) / 1000))
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  })
</script>

<canvas bind:this={canvas} width={view.width * scale} height={view.height * scale} style:aspect-ratio="{view.width}/{view.height}"></canvas>

<style>
  canvas { display: block; width: 100%; image-rendering: pixelated; }
</style>
