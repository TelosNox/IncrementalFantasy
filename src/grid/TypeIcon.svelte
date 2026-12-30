<script lang="ts">
  import Icon from '../journey/Icon.svelte'
  import { TYPES, type Type } from './content'

  let { type, size = 17 }: { type: Type; size?: number } = $props()
  const NAMES = { reactor: 'raid', boss: 'boss', bar: 'bar', forge: 'forge', story: 'stage', worm: 'detour', lure: 'ranch', fire: 'flame', attic: 'hole', claw: 'claw', square: 'target', bird: 'short', quest: 'quest', shop: 'crate', way: 'road' } as const
</script>

<Icon name={NAMES[type]} {size} color={TYPES[type].color} title={TYPES[type].name} />
