<script lang="ts">
  import { KIND_INFO, hero } from '../content'
  import { drag } from '../drag'
  import { art } from '../draw'
  import Icon from '../Icon.svelte'
  import { CROWD_BONUS, LEFT_BONUS, covered, doorLoot, type DoorRule, type RaidPuzzle } from '../puzzles'
  import { store } from '../store.svelte'

  let { p }: { p: RaidPuzzle } = $props()

  const loot = $derived(doorLoot(p))
  const sum = $derived(loot.reduce((a, b) => a + b, 0))
  const RULES: Record<DoorRule, string> = { left: `+${LEFT_BONUS} if the left opens`, alone: 'for one person', crowd: `+${CROWD_BONUS} per person` }
  const send = (i: number, door: number) => store.move('raid', (q) => (q.at[i] = door))
</script>

<p class="best" class:perfect={sum === p.best}>{sum} Materia, {sum === p.best ? 'the best!' : `best is ${p.best}`}</p>
<div class="doors" style:--n={p.doors.length}>
  {#each p.doors as door, d (d)}
    {@const has = covered(p, d)}
    <div class="door" class:open={loot[d] > 0} data-drop={d}>
      <div class="needs asks">
        <b>+{loot[d] || door.loot}</b>
        <span>{#each door.asks as k, j (j)}<i class:met={has[j]} title={KIND_INFO[k].name}><Icon name={k} size={20} color={has[j] ? '#10251a' : undefined} /></i>{/each}</span>
        {#if door.rule}<small>{RULES[door.rule]}</small>{/if}
      </div>
      <div class="crew">
        {#each p.crew as id, i (id)}
          {#if p.at[i] === d}
            <button class="pieces" title="{hero(id).name}: click to send one door on, or drag" use:drag={(z) => send(i, Number(z))} onclick={() => send(i, (d + 1) % p.doors.length)}>
              <img src={art(id)} alt={hero(id).name} height="36" />
              <span>
                {#each hero(id).skills as k (k)}<Icon name={k} size={16} color={door.asks.includes(k) ? undefined : '#6d5d94'} />{/each}
              </span>
            </button>
          {/if}
        {/each}
      </div>
    </div>
  {/each}
</div>

<style>
  .best { text-align: right; line-height: 1.2; }
  .perfect { color: var(--life); font-weight: bold; }
  .doors { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 6px; }
  .door { background: #17222e; border: 2px solid #3d556b; border-radius: 8px; min-height: 204px; display: flex; flex-direction: column; }
  .door.open { border-color: var(--life); background: #17352a; }
  .needs { display: grid; justify-items: center; align-content: start; gap: 2px; min-height: 70px; padding: 3px 3px 5px; background: #0e141b; border-radius: 6px 6px 0 0; text-align: center; }
  .needs b { font-size: 18px; line-height: 1.1; color: var(--gold); }
  .open .needs b { color: var(--life); }
  .needs small { line-height: 1.1; color: var(--gold); }
  .needs span { display: flex; gap: 3px; }
  .needs i { width: 28px; height: 28px; display: grid; place-items: center; border: 2px dashed #56738d; border-radius: 6px; }
  .needs .met { background: var(--life); border: 2px solid var(--life); }
  .crew { flex: 1; display: flex; flex-wrap: wrap; align-content: center; justify-content: center; gap: 4px; padding: 4px 2px; }
  button { position: relative; padding: 3px 3px 2px; display: grid; justify-items: center; gap: 1px; background: #24364a; border-color: #46617b; cursor: grab; width: 52px; }
  button img { height: 36px; max-width: 44px; object-fit: contain; pointer-events: none; }
  button span { display: flex; gap: 5px; }
</style>
