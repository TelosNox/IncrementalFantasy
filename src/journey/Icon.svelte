<script lang="ts">
  import { KIND_INFO, STATIONS, type Kind, type StationId } from './content'

  type Name = Kind | StationId | 'time' | 'boss' | 'crate' | 'star' | 'far' | 'own' | 'road' | 'side' | 'detour' | 'quest' | 'short' | 'auto' | 'flame' | 'hole' | 'claw' | 'target'
  let { name, size = 18, color, title }: { name: Name; size?: number; color?: string; title?: string } = $props()

  const PATHS: Record<Name, string> = {
    guards: 'M8 1l6 2v5c0 4-3 6-6 7-3-1-6-3-6-7V3z',
    fights: 'M15 1v3l-7.5 7.5 1 1L7 14l-2-2-3 3-1-1 3-3-2-2 1.500-1.500 1 1L12 1z',
    terrain: 'M0 14L6 3l3 5 2-3 5 9z',
    errands: 'M8 1l7 3v8l-7 3-7-3V4zm0 2L4.500 4.500 8 6l3.500-1.500zM3 6v5l4 1.700v-5z',
    talk: 'M1 2h14v9H8l-4 4v-4H1zm3 3.500v2h2v-2zm3 0v2h2v-2zm3 0v2h2v-2z',
    time: 'M3 1h10v2.500L9.500 8l3.500 4.500V15H3v-2.500L6.500 8 3 3.500z',
    raid: 'M9.500 0L2 9h5l-1.500 7L14 6.500H9z',
    forge: 'M1 2h10l3 2v2h-4v9H6V6H1z',
    fort: 'M2 1h3v2h2V1h2v2h2V1h3v5h-1.500v9H9v-4H7v4H3.500V6H2z',
    ranch: 'M8 0c3.500 0 6 5.500 6 9.500a6 6 0 0 1-12 0C2 5.500 4.500 0 8 0z',
    bar: 'M2 2h9v2h3v7h-3v3H2zm9 4v3h1V6z',
    stage: 'M1 2h14v6c0 4-3 7-7 7S1 12 1 8zm3 3v2h3V5zm5 0v2h3V5zM5 10c1.500 2 4.500 2 6 0z',
    boss: 'M8 1c4 0 7 2.500 7 6 0 2-1 3.500-2.500 4.500V15h-9v-3.500C2 10.500 1 9 1 7c0-3.500 3-6 7-6zM4 7v3h3V7zm5 0v3h3V7z',
    crate: 'M1 2h14v12H1zm2 2v8h2V4zm4 0v8h2V4zm4 0v8h2V4z',
    star: 'M8 0l2.400 5.200 5.600.600-4.200 3.800L13 15.200 8 12.300 3 15.200l1.200-5.600L0 5.800l5.600-.600z',
    far: 'M3 1h2v1h9l-2 3.500L14 9H5v6H3z',
    own: 'M2 13h3v2H2zm1-3V6h7V4.500L13.500 7 10 9.500V8H5v2zM11 1h3v2h-3z',
    road: 'M6 1h4l4 14H2zM7.300 3v2.500h1.400V3zm-.200 4.500V10h1.800V7.500zM6.900 12v2.500h2.200V12z',
    side: 'M7 15V9L2 4l1.500-1.500L8 7l4.500-4.500L14 4 9 9v6z',
    detour: 'M2 13V7a5 5 0 0 1 10 0v2h3l-4.200 5.500L6.500 9H9V7a2 2 0 0 0-4 0v6z',
    quest: 'M5.500 1h5l-1 9h-3zM6 11.500h4V15H6z',
    auto: 'M8 1a7 7 0 0 1 6.300 4H16l-2.500 4L11 5h1.100A5 5 0 0 0 3.300 6.300L1.500 5.400A7 7 0 0 1 8 1zM2.500 7L5 11H3.900a5 5 0 0 0 8.800-1.300l1.800.900A7 7 0 0 1 1.700 11H0z',
    short: 'M1 3h3l5 5-5 5H1l5-5zM8 3h3l5 5-5 5H8l5-5z',
    flame: 'M8 0c1 3 5 5 5 9.500A5.200 5.200 0 0 1 8 15a5.200 5.200 0 0 1-5-5.500C3 7.500 4 6 5 5c0 1.500.500 2 1.200 2.300C6 4.500 6.800 2 8 0zM8 8.500c-1.200 1.300-2 2.200-2 3.400A2 2 0 0 0 8 14a2 2 0 0 0 2-2.100c0-1.200-.800-2.100-2-3.400z',
    hole: 'M1 1h14v14H1zM3 3v3l3-3zm5 1L4 8l2 4 4 1 3-4-1-4z',
    claw: 'M7 0h2v3h2.500L15 7l-2.500 7L11 13l1.500-5.500L10 5.500 9 13H7L6 5.500 3.500 7.500 5 13l-1.500 1L1 7l3.500-4H7z',
    target: 'M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0zm0 2.500a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11zM8 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',
  }
  const auto = $derived(
    name in KIND_INFO ? KIND_INFO[name as Kind].color : name in STATIONS ? STATIONS[name as StationId].color : name === 'time' ? '#ff8fa8' : name === 'boss' ? '#f3e9ff' : 'currentColor',
  )
</script>

<svg viewBox="0 0 16 16" width={size} height={size} fill={color ?? auto} fill-rule="evenodd" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
  {#if title}<title>{title}</title>{/if}
  <path d={PATHS[name]} />
</svg>

<style>
  svg { display: inline-block; vertical-align: -0.18em; flex: none; }
</style>
