<script lang="ts">
  // The doors are in the wall, whoever has none yet waits in front of them.
  import Icon from '../../journey/Icon.svelte'
  import { drag } from '../../journey/drag'
  import { art } from '../../journey/draw'
  import { HEROES } from '../content'
  import Frame from '../../squelch/Frame.svelte'
  import Backdrop from '../Backdrop.svelte'
  import Goals from '../Goals.svelte'
  import { LEFT, SYMBOLS, covered, doorLoot, type Reactor } from '../puzzles'
  import { pumpHall } from '../stages'
  import { store } from '../store.svelte'

  let { p }: { p: Reactor } = $props()
  const crew = $derived(store.g.crew)
  let at = $state<number[]>(store.g.crew.map(() => -1))
  const loot = $derived(doorLoot(p, crew, at))
  const sum = $derived(loot.reduce((a, b) => a + b, 0))
  const [W, WALL, FOOT] = [620, 18, 190]
  /** Whoever opened a door goes in. */
  const enters = $derived(store.g.run.phase === 'work')
  const send = (i: number, door: number) => (at[i] = door)
</script>

{#snippet person(i: number)}
  {@const id = crew[i]}
  <button class="person" disabled={enters} title="{HEROES[id].name}: click for the next door, or drag" use:drag={(z) => send(i, Number(z))} onclick={() => send(i, at[i] + 1 >= p.doors.length ? -1 : at[i] + 1)}>
    <img src={art(id)} alt={HEROES[id].name} width="46" />
    <span>{#each SYMBOLS[id] as k (k)}<Icon name={k} size={15} />{/each}</span>
  </button>
{/snippet}

{#snippet board()}
<div class="plant" class:enters style:height="{FOOT + 76}px">
  <Backdrop width={W} height={FOOT + 76} paint={() => pumpHall(FOOT - 8)} />
  <div class="doors" style:--n={p.doors.length} style:top="{WALL}px" style:height="{FOOT - WALL}px">
    {#each p.doors as door, d (d)}
      {@const met = covered(p, crew, at, d)}
      {@const helped = door.rule === 'left' && loot[d - 1] > 0}
      <div class="door" class:open={loot[d] > 0} data-drop={d}>
        <em class="sign"><i class="lamp"></i>Door {d + 1}</em>
        <span class="gate" aria-hidden="true"><i class="wing"></i><i class="wing"></i></span>
        <b class="loot">+{loot[d] || door.loot + (helped ? LEFT : 0)} <svg viewBox="0 0 10 8" width="17" height="14" shape-rendering="crispEdges" aria-hidden="true"><path fill="#fff3dd" d="M0 1h7v5H6v1H1V6H0z" /><path fill="#58d98c" d="M1 1h5v1H1z" /><path fill="#c9b79c" d="M7 2h2v3H7V4h1V3H7zM1 7h5v1H1z" /></svg></b>
        <span class="asks g-asks">{#each door.asks as k, j (j)}<i class:met={met[j]}><Icon name={k} size={17} color={met[j] ? '#10251a' : undefined} /></i>{/each}</span>
        {#if door.rule === 'alone'}<small>one person only</small>{/if}
        {#if door.rule === 'left'}<small class:helped>{helped ? `✓ with +${LEFT} from` : `+${LEFT} more if`} <em>Door {d}</em>{helped ? '' : ' opens too'}</small>{/if}
        <div class="stand">{#each crew as id, i (id)}{#if at[i] === d}{@render person(i)}{/if}{/each}</div>
        {#if enters && loot[d]}<b class="fly">+{loot[d]}</b>{/if}
      </div>
    {/each}
  </div>
  <div class="hall g-pieces" data-drop="-1" style:top="{FOOT + 4}px">
    <small>Waiting outside</small>
    {#each crew as id, i (id)}{#if at[i] < 0}{@render person(i)}{/if}{/each}
  </div>
</div>
{/snippet}
{#snippet goals()}<Goals {p} value={sum} unit="cups of tea" />{/snippet}
{#snippet action()}<button class="go" disabled={at.every((d) => d < 0) || enters} onclick={() => store.solve([...at])}>Open the doors</button>{/snippet}
<Frame rule="Click people or drag them to a door. It opens when they bring all its symbols." width={W} {board} {goals} {action} moves={at.join()} reached={sum > 0} />

<style>
  .plant { position: relative; }
  .doors { position: absolute; left: 0; right: 0; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 8px; }
  .door { position: relative; display: flex; flex-direction: column; align-items: center; gap: 3px; text-align: center; }
  /* The same plate on the door and wherever a rule names it. */
  em { font-style: normal; font-weight: bold; font-size: 13px; color: #cfe3f5; background: #46617b; }
  .sign { position: relative; z-index: 1; align-self: stretch; padding: 1px 0 2px; border-radius: 6px 6px 0 0; box-shadow: inset 0 2px #6d8aa6; }
  .lamp { display: inline-block; width: 8px; height: 8px; margin-right: 6px; border-radius: 50%; background: #d8553f; box-shadow: 0 0 5px #d8553f; }
  .open .lamp { background: #eafff2; box-shadow: 0 0 6px #fff; }
  .open .sign { color: #10251a; background: var(--life); box-shadow: none; }
  /* Behind it is the tea. */
  .gate { position: absolute; inset: 20px 0 0; overflow: hidden; border: 4px solid #56697a; border-top: 0; border-bottom-width: 0; background: radial-gradient(ellipse at 50% 108%, #a6f5c5 0, #3fae72 26%, #1b5a3d 52%, #0e2a20 82%); }
  .open .gate { border-color: var(--life); }
  .wing { position: absolute; top: 0; bottom: 0; width: 50%; background: linear-gradient(#0000 calc(100% - 9px), #11181f calc(100% - 9px) calc(100% - 8px), #0000 0), repeating-linear-gradient(-45deg, #b8932f 0 7px, #1b242c 7px 14px) 0 100% / 100% 8px no-repeat, linear-gradient(90deg, #3a4f62 0 3px, #2b3c4b 3px calc(100% - 3px), #1b2732 calc(100% - 3px)); transition: translate 0.45s cubic-bezier(0.4, 0, 0.2, 1); }
  .wing:first-child { left: 0; }
  .wing:last-child { right: 0; }
  .open .wing:first-child { translate: -90% 0; }
  .open .wing:last-child { translate: 90% 0; }
  .door > :not(.gate) { position: relative; z-index: 1; }
  .loot { display: flex; align-items: center; gap: 4px; margin-top: 1px; font-size: 19px; line-height: 1.1; color: var(--gold); text-shadow: 0 0 4px #0e1a22, 0 0 4px #0e1a22; }
  .open .loot { color: var(--life); }
  .door small { padding: 0 5px; font-size: 12px; line-height: 1.2; color: var(--gold); text-shadow: 0 0 4px #0e1a22, 0 0 4px #0e1a22; }
  .door small em { display: inline-block; padding: 0 5px; font-size: 11.5px; border-radius: 4px; text-shadow: none; }
  .door .helped { color: var(--life); }
  .asks { display: flex; justify-content: center; gap: 3px; }
  .asks i { display: grid; place-items: center; width: 25px; height: 25px; background: #10182099; border: 2px dashed #7391ad; border-radius: 6px; }
  .asks .met { background: var(--life); border: 2px solid var(--life); }
  .stand { display: flex; justify-content: center; align-self: stretch; margin: auto 5px -8px; }
  .person { position: relative; flex: 0 1 50px; display: grid; justify-items: center; gap: 1px; padding: 0; background: none; border: 0; opacity: 1; cursor: grab; filter: drop-shadow(0 3px 2px #0008); animation: land 0.22s; }
  .person img { display: block; pointer-events: none; }
  .person span { display: flex; gap: 3px; padding: 2px 5px; background: #101820e6; border: 2px solid #46617b; border-radius: 7px; pointer-events: none; }
  /* Whoever is dragged is above everything else. */
  .doors:has(.person:active), .door:has(.person:active) { z-index: 3; }
  .person:hover:not(:disabled) span { border-color: var(--life); }
  .hall { position: absolute; left: 0; right: 0; height: 74px; display: flex; align-items: center; gap: 12px; padding: 0 8px; }
  .hall small { color: #9fb4c6; }
  .fly { position: absolute !important; bottom: 34px; font-size: 26px; color: var(--gold); text-shadow: 0 2px 0 #0e1a22, 0 0 6px #0e1a22; animation: fly 0.8s 0.15s both; }
  .enters .open .person { animation: enter 0.6s both ease-in; }
  .enters .door:not(.open) .person { animation: shake 0.24s 3; }
  .enters .open small, .enters .open .asks { opacity: 0; transition: opacity 0.2s; }
  .enters .open .gate { animation: shine 1s both; }
  @keyframes land { from { transform: translateY(-14px); } }
  @keyframes enter { to { transform: translateY(-34px) scale(0.55); opacity: 0; } }
  @keyframes shake { 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
  @keyframes shine { 60%, 100% { filter: brightness(1.5); } }
  @keyframes fly { from { opacity: 0; } 30% { opacity: 1; } to { opacity: 0; transform: translateY(-46px); } }
  @media (prefers-reduced-motion: reduce) { .wing { transition: none; } .person, .enters .person { animation: none !important; } }
</style>
