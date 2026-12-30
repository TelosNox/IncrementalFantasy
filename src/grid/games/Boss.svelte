<script lang="ts">
  import { onDestroy } from 'svelte'
  import { art } from '../../journey/draw'
  import { HEROES } from '../content'
  import Frame from '../../squelch/Frame.svelte'
  import Goals from '../Goals.svelte'
  import { ACTS, BOOM, FUSE, HIT, act, canAct, fightTime, fighters, moveIn, moveNow, nextUp, overAt, prey, startFight, type Boss, type HeroId, type Move, type Quirk } from '../puzzles'
  import { store } from '../store.svelte'

  let { p }: { p: Boss } = $props()
  const { crew, run: { items } } = store.g
  const opener = items.includes('opener')
  // svelte-ignore state_referenced_locally
  let f = $state(startFight(p))
  let done = $state<HeroId[]>([])
  /** What the last round did, shown right where it happened. */
  let blow = $state<{ hurt: number; hit: boolean; lost: number; text: string } | null>(null)
  /** Somebody has gone to another chapter in the meantime. */
  let gone = false
  onDestroy(() => (gone = true))
  const over = $derived(overAt(p, f))
  const now = $derived(moveNow(p, f))

  const LABEL = opener ? 'your can opener goes through' : 'swings bounce off'
  const MOVES: Record<Move, [string, string, string]> = {
    open: ['Open', 'does nothing', '#86f0ac'], spikes: ['Spikes out', 'hurt whoever swings', '#ffd15c'], slam: ['Slam', crew.includes('barrel') ? 'hits back, unless Barrel stops it' : 'hits back, whoever moves', '#ff6f55'],
    front: ['Steel front', LABEL, '#8fa6c4'], back: ['Turned away', 'swings count twice', '#86f0ac'], yawn: ['Yawn', 'whoever moves falls asleep', '#c08cff'],
    heap: ['In pieces', 'nothing hits him', '#b9a9dd'], asleep: ['Fast asleep', 'hits count twice', '#86f0ac'], nod: ['Nodding off', 'nobody loud, and he sleeps', '#9fd4ff'],
  }
  const QUIRKS: Record<Quirk, string> = {
    heap: 'After every hit he falls to pieces. Then nothing hits him for a round.',
    sleeper: 'He is asleep. Claude and Barrel are loud and wake him, the others are not.',
    fuse: `His fuse burns for ${FUSE} rounds, then he goes off and costs ${BOOM * HIT} more.${crew.includes('barrel') ? ' Barrel steps on it, and it starts over.' : ' Then it starts over.'}`,
  }
  /** Now and the next three. What somebody has changed shows in the first one. */
  const ahead = $derived([0, 1, 2, 3].map((n) => moveIn(p, f, n)))
  /** The next one can depend on what somebody does now. Then both are there. */
  const nexts = $derived(nextUp(p, f))
  /** One box per round, the red ones are lost to hits. */
  const boxes = $derived.by(() => {
    let q = startFight(p)
    const out: boolean[] = []
    for (const id of done) {
      const next = act(p, q, id, opener)
      out.push(false, ...Array<boolean>((next.hits - q.hits) * HIT).fill(true))
      q = next
    }
    return out
  })
  const shown = $derived(Math.max(p.goals[0] + 2, boxes.length))

  function play(id: HeroId) {
    if (over || !canAct(f, id)) return
    const next = act(p, f, id, opener)
    const hit = next.hits > f.hits
    const boom = p.quirk === 'fuse' && f.fuse === 1 && id !== 'barrel' && next.hp > 0
    blow = {
      hurt: f.hp - next.hp, hit, lost: (next.hits - f.hits) * HIT,
      text: boom ? 'BOOM' : hit ? (now === 'spikes' ? 'Right into the spikes' : 'Nobody stopped the slam') : id === 'wifi' ? `${MOVES[prey(p, f)][0]}: gone` : now === 'heap' && (id === 'claude' || id === 'barrel') ? 'Nothing there to hit' : now === 'asleep' && next.dozes ? 'Pssst' : now === 'asleep' ? 'He is wide awake now' : id === 'claude' && f.hp === next.hp ? 'Clang' : id === 'barrel' && now === 'slam' ? 'Stopped! It staggers' : id === 'tofa' ? 'Ready for a big one' : id === 'airis' ? 'It listens politely' : id === 'herring' ? 'It looks the other way' : '',
    }
    f = next
    done = [...done, id]
    if (overAt(p, f)) setTimeout(() => gone || store.solve([...done]), 1100)
  }
</script>

{#snippet hint()}{#if p.quirk}<p class="quirk">{QUIRKS[p.quirk]}</p>{/if}{/snippet}
{#snippet board()}
<div class="fight">
<div class="foe">
{#key done.length}
  <div class="arena" class:ouch={blow?.hit}>
    <div class="boss {over ? '' : now}">
      {#if !over && now === 'spikes'}
        <svg class="behind" viewBox="-70 -60 140 120">{#each Array(14) as _, i (i)}<path d="M-9 -38L0 -60L9 -38z" transform="rotate({(i / 14) * 360})" fill={i % 2 ? '#ffd15c' : '#ff9b45'} />{/each}</svg>
      {/if}
      <img class:hurt={!!blow?.hurt} src={art(p.art)} alt={p.name} />
      {#if !over && now === 'front'}
        <svg class="over" viewBox="0 0 100 60"><path d="M8 4h84v44l-42 10L8 48z" fill="#8fa6c4" stroke="#dfe8f5" stroke-width="3" /><path d="M50 6v50" stroke="#5f7592" stroke-width="3" />{#each [16, 84] as x (x)}<circle cx={x} cy="13" r="3" fill="#43566f" /><circle cx={x} cy="42" r="3" fill="#43566f" />{/each}</svg>
      {:else if !over && now === 'slam'}
        <svg class="over arm" viewBox="0 0 100 100"><g stroke="#2a1712" stroke-width="3" stroke-linejoin="round"><path d="M34 0h32v34H34z" fill="#6b7688" /><path d="M28 26h44v14H28z" fill="#8fa6c4" /><path d="M18 40h64v30q0 6-6 6H24q-6 0-6-6z" fill="#ff6f55" /><path d="M20 62h15v24q0 6-7.500 6T20 86zM35 62h15v28q0 6-7.500 6T35 90zM50 62h15v28q0 6-7.500 6T50 90zM65 62h15v24q0 6-7.500 6T65 86z" fill="#ff9b86" /><path d="M10 46q0-6 6-6h6v26h-6q-6 0-6-6z" fill="#ff9b86" /></g></svg>
      {:else if !over && (now === 'yawn' || now === 'asleep' || now === 'nod' || (f.stunned && now === 'open'))}<b class="sign" style:color={MOVES[now][2]}>{now === 'nod' ? 'z…' : now === 'open' ? '✦ ✧ ✦' : 'Zzz'}</b>{/if}
    </div>
    {#if p.quirk === 'fuse' && !over}<div class="fuse" class:soon={f.fuse < 3} title="Rounds until he goes off">{#each Array(FUSE) as _, i (i)}<i class:lit={i < f.fuse}></i>{/each}<b>{f.fuse === 1 ? 'goes off now' : `goes off in ${f.fuse}`}</b></div>{/if}
    {#if blow?.hurt}<b class="fly dealt">−{blow.hurt}</b>{/if}
    {#if blow?.hit}<b class="fly lost">+{blow.lost} rounds</b>{/if}
    <div class="hp"><i style:width="{(Math.max(0, f.hp) / p.hp) * 100}%"></i><span>{Math.max(0, f.hp)} of {p.hp}</span></div>
    <p class:bad={blow?.hit}>{over ? (f.hp <= 0 ? 'Down it goes!' : 'It got bored and left.') : blow?.text}</p>
  </div>
{/key}
<div class="moves g-next">
  {#each ahead as m, i (i)}
    <span style:--c={MOVES[m][2]} class:now={!i} title={i === 1 && nexts[1] ? undefined : `${MOVES[m][0]}: ${MOVES[m][1]}`}><small>{i ? `in ${i}` : 'now'}</small>{#if i === 1 && nexts[1]}{#each nexts as [when, then] (when)}<em style:--c={MOVES[then][2]} title="{MOVES[then][0]}: {MOVES[then][1]}">{when}: <b>{MOVES[then][0]}</b></em>{/each}{:else}<b>{!i && f.stunned && m === 'open' ? 'Wide open' : MOVES[m][0]}</b>{/if}{#if !i}<small>{MOVES[m][1]}</small>{/if}</span>
  {/each}
</div>
</div>
<div class="acts g-pieces">
  {#each fighters(p, crew) as id (id)}
    {@const up = canAct(f, id)}
    {@const next = act(p, f, id, opener)}
    {@const more = fightTime(next) - fightTime(f)}
    {@const left = up ? 0 : f.asleep[id]! - f.round}
    <button disabled={over || !up} onclick={() => play(id)}>
      <img src={art(id)} alt={HEROES[id].name} height="32" />
      <span><b>{ACTS[id].name}</b><small>{#if !up}{id === 'herring' ? 'thinks of a new one' : 'asleep'}{:else if id === 'wifi'}steals “{MOVES[prey(p, f)][0]}”{:else if id === 'barrel' && p.quirk === 'fuse'}steps on the fuse, {ACTS[id].about}{:else if id === 'airis' && now === 'slam'}too late for that{:else if id !== 'claude'}{ACTS[id].about}{:else if f.ready}wound up, ×2{/if}</small></span>
      <span class="does">{#if up && (id === 'claude' || id === 'barrel')}<b>{f.hp - next.hp} damage</b>{/if}<em class:bad={more > 1 && up}>{!up ? `${left} more ${left === 1 ? 'round' : 'rounds'}` : more > 1 ? `hit: ${more} rounds` : '1 round'}</em></span>
    </button>
  {/each}
</div>
</div>
<div class="rounds" style:--n={shown} title="Rounds used. Red ones were lost to hits.">
  {#each Array(shown) as _, i (i)}<i class:used={i < boxes.length} class:red={boxes[i]}>{#if p.goals.includes(i + 1)}{'★'.repeat(p.goals.indexOf(i + 1) + 1)}{/if}</i>{/each}
</div>
{/snippet}
{#snippet goals()}<Goals {p} value={fightTime(f)} unit="rounds" />{/snippet}
<Frame rule="One move per round. Getting hit costs {HIT} more rounds." width={760} {hint} {board} {goals} moves={done.length} />

<style>
  .fight { display: grid; grid-template-columns: 1fr 272px; gap: 9px; }
  .foe { display: grid; gap: 6px; }
  .arena { position: relative; display: grid; justify-items: center; gap: 4px; padding: 10px 8px 2px; background: #17222e; border-radius: 8px; }
  .ouch { animation: ouch 0.5s; }
  @keyframes ouch { 0%, 60% { background: #8a2c20; } 15% { transform: translateX(-7px); } 30% { transform: translateX(7px); } 45% { transform: translateX(-4px); } }
  .boss { position: relative; display: grid; place-items: center; width: 300px; height: 200px; }
  .boss img { position: relative; height: 186px; max-width: 270px; object-fit: contain; }
  .boss svg { position: absolute; }
  .behind { inset: 0; }
  .over { width: 168px; bottom: 0; }
  /* The fist is up. It comes down on whoever moves. */
  .arm { width: 96px; bottom: auto; top: -10px; right: 4px; animation: arm 0.9s infinite; }
  @keyframes arm { 0%, 55% { transform: translateY(0); } 70% { transform: translateY(26px); } 100% { transform: translateY(0); } }
  .back img { transform: scaleX(-1); filter: brightness(0.6); }
  .sign { position: absolute; top: -4px; right: 4px; font-size: 26px; }
  .heap img { transform: scaleY(0.42); transform-origin: bottom; filter: saturate(0.5); }
  .asleep img { filter: brightness(0.75); }
  .quirk { color: #ffd9a0; }
  .fuse { position: absolute; left: 10px; top: 10px; display: flex; align-items: center; gap: 3px; font-size: 13px; color: var(--gold); }
  .fuse i { width: 14px; height: 7px; border-radius: 3px; background: #0c0818; }
  .fuse .lit { background: #ffb45c; }
  .soon, .soon .lit { color: #ff8a73; }
  .soon .lit { background: var(--hot); }
  .hurt { animation: hurt 0.35s; }
  @keyframes hurt { 0% { filter: brightness(3); } 40% { translate: 8px 0; } }
  .fly { position: absolute; top: 26px; font-size: 25px; text-shadow: 0 2px 3px #000; animation: fly 1.3s forwards; pointer-events: none; }
  .dealt { left: 68%; color: var(--gold); }
  .lost { right: 66%; color: #ff8a73; }
  @keyframes fly { 70% { opacity: 1; } to { translate: 0 -26px; opacity: 0; } }
  .hp { position: relative; width: 100%; height: 19px; background: #0c0818; border-radius: 5px; overflow: hidden; text-align: center; }
  .hp i { position: absolute; inset: 0 auto 0 0; background: var(--hot); }
  .hp span { position: relative; font-size: 13px; font-weight: bold; text-shadow: 0 1px 2px #000; }
  .arena p { min-height: 20px; color: var(--gold); }
  .bad, .arena .bad { color: #ff8a73; }
  .moves { display: grid; grid-template-columns: 1.6fr 1.25fr 0.95fr 0.95fr; gap: 5px; }
  .moves span { display: grid; align-content: center; justify-items: center; min-height: 58px; padding: 2px; border: 2px solid var(--line); border-radius: 7px; text-align: center; line-height: 1.15; opacity: 0.8; }
  .moves .now { border-color: var(--c); opacity: 1; }
  .moves b { color: var(--c); }
  .moves em { font-size: 12px; font-style: normal; color: var(--dim); white-space: nowrap; }
  .now b { font-size: 18px; }
  .moves small { font-size: 12px; color: var(--dim); }
  /* Close together: nobody wants to cross the whole screen every round. */
  .acts { display: grid; align-self: start; grid-auto-rows: 47px; gap: 4px; }
  .acts button { display: grid; grid-template-columns: 38px 1fr auto; align-items: center; gap: 7px; padding: 0 8px 0 5px; line-height: 1.1; text-align: left; }
  .acts img { justify-self: center; max-width: 38px; object-fit: contain; }
  .acts span { display: grid; gap: 1px; }
  .acts small { font-size: 12px; color: var(--dim); }
  .does { justify-items: end; font-size: 13px; }
  .does b { color: var(--gold); }
  .acts em { font-style: normal; }
  .rounds { margin-top: 8px; display: grid; grid-template-columns: repeat(var(--n), 1fr); gap: 2px; }
  .rounds i { display: grid; place-items: center; height: 17px; font-style: normal; font-size: 8px; letter-spacing: -1px; color: var(--gold); background: #120d22; border-radius: 3px; }
  .rounds .used { background: #56738d; }
  .rounds .red { background: var(--hot); }
  @media (prefers-reduced-motion: reduce) { .arm { animation: none; } }
</style>
