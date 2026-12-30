<script lang="ts">
  // A boss. On top everything it is going to do, on the right the four places, always the same ones.
  import { onDestroy } from 'svelte'
  import Backdrop from '../../grid/Backdrop.svelte'
  import type { Fight, Move } from '../../grid/puzzles'
  import { art } from '../../journey/draw'
  import Frame from '../../squelch/Frame.svelte'
  import { NAMES, RULE, habit } from '../boards'
  import { PLACES, ROCKET, SWING, WOUND, canMove, doing, doingIn, duelTime, helperIn, move, seated, startDuel, type Duel, type Fighter, type Place } from '../duel'
  import Goals from '../../squelch/Goals.svelte'
  import type { Hours } from '../../squelch/puzzles'
  import type { HeroId } from '../puzzles'
  import { beach, nibble, storage } from '../stages'

  let { p, crew, most, done, hours }: { p: Duel; crew: HeroId[]; most: number; done: (value: number) => void; hours?: Hours[] } = $props()
  const [W, H, SLOTS] = [760, 402, 7]
  // svelte-ignore state_referenced_locally
  const scenery = { mitoslime: nibble, boolinen: storage }[p.art] ?? beach
  // svelte-ignore state_referenced_locally
  let past = $state.raw<{ f: Fight; who: Fighter | null }[]>([{ f: startDuel(p, crew), who: null }])
  const f = $derived(past.at(-1)!.f)
  const over = $derived(f.hp <= 0)
  const now = $derived(doing(p, f))
  /** The first round in the bar: the one before. The bar moves along, because there is no last round. */
  const first = $derived(Math.max(0, f.round - (over ? 2 : 1)))
  const newest = $derived(crew.findLast((id) => habit(p, id)))
  /** What the last round did, shown right where it happened. */
  let blow = $state<{ hurt: number; lost: number; text: string } | null>(null)

  const MOVES: Record<Move, [string, string, string]> = $derived({
    open: ['Open', 'does nothing', '#86f0ac'], spikes: ['Spikes out', 'hurt whoever swings', '#ffd15c'], slam: ['Slam', crew.includes('barrel') ? 'hits back, unless Barrel stops it' : 'hits back, whoever moves', '#ff6f55'],
    front: ['Steel front', 'swings bounce off', '#8fa6c4'], back: ['Looks away', 'the big swing counts ×2', '#86f0ac'], yawn: ['Yawn', 'whoever moves falls asleep', '#c08cff'],
    heap: ['In pieces', 'nothing hits it', '#b9a9dd'], asleep: ['Fast asleep', 'hits count twice', '#86f0ac'], nod: ['Nodding off', '', '#9fd4ff'],
  })
  /** The same in the few words there is room for in the bar. */
  const BRIEF: Record<Move, string> = { open: 'does nothing', spikes: 'hurt who swings', slam: 'hits back', front: 'swings bounce', back: 'Swing', yawn: 'puts you to sleep', heap: '', asleep: '', nod: '' }
  const PLACE: Record<Place, { name: string; act: string; about: string; empty: string }> = {
    strike: { name: 'Strike', act: 'Swing', about: 'the big sword', empty: '' },
    block: { name: 'Block', act: 'Bash', about: 'stops a slam', empty: 'Nobody here yet to stop a slam' },
    wind: { name: 'Wind up', act: 'Wind up', about: `next swing: ${SWING * WOUND}, not ${SWING}`, empty: '' },
    talk: { name: 'Talk', act: '“Excuse me?”', about: 'it listens for 2 rounds', empty: '' },
  }
  const nameOf = (does: Move, helper: HeroId | null, dazed: boolean): string => (does !== 'open' ? MOVES[does][0] : helper === 'vincent' ? 'Has a drink' : dazed ? 'Wide open' : MOVES.open[0])
  /** The bar: what has just happened, and what is going to. */
  const bar = $derived(Array.from({ length: SLOTS }, (_, k) => {
    const r = first + k, gone = past[r + 1], was = past[r]
    const does = was ? doing(p, was.f) : doingIn(p, crew, f, r)
    return { r, does, who: gone?.who ?? null, lost: gone ? duelTime(gone.f) - duelTime(was.f) - 1 : 0, helper: helperIn(p, crew, r), dazed: was && does === 'open' && was.f.stunned }
  }))

  /** From behind a swing counts twice. Barrel’s bash does not. */
  const twice = (place: Place): boolean => now === 'back' && !over && place === 'strike'
  function play(id: Fighter) {
    if (!canMove(f, id)) return
    const next = move(p, crew, f, id)
    const lost = duelTime(next) - duelTime(f) - 1
    const rocket = helperIn(p, crew, f.round) === 'cider'
    blow = {
      hurt: f.hp - next.hp, lost,
      text: lost ? (now === 'spikes' ? 'Right into the spikes' : 'Nobody stopped the slam') : rocket ? (f.hp - next.hp >= ROCKET ? 'The rocket lands' : 'The rocket bounces off') : id === 'claude' && f.hp === next.hp ? 'Clang' : id === 'barrel' && now === 'slam' ? 'Stopped! It staggers' : id === 'tofa' ? 'Ready. Sort of.' : id === 'airis' ? 'It listens politely' : '',
    }
    past = [...past, { f: next, who: id }]
  }
  function back() {
    if (past.length < 2) return
    past = past.slice(0, -1)
    blow = null
  }
  let field: HTMLElement
</script>

<svelte:window onkeydown={(e) => e.key === 'Backspace' && field.offsetParent && back()} />
{#snippet hint()}<p>{past.length > 1 || !newest ? '' : habit(p, newest)}</p>{/snippet}
{#snippet board()}
<div class="duel" bind:this={field} style:height="{H}px">
  <Backdrop width={W} height={H} paint={() => scenery(W, 292)} />
  <ol class="bar g-next">
    {#each bar as b (b.r)}
      {@const here = b.r === f.round && !over}
      <li class:here class:gone={b.r < f.round} class:help={b.helper} style:--c={MOVES[b.does][2]} title="{MOVES[b.does][0]}: {MOVES[b.does][1]}">
        <small>{b.r < f.round ? 'just now' : here ? 'now' : `in ${b.r - f.round}`}</small>
        <b>{nameOf(b.does, b.helper, b.dazed)}</b>
        <small class="brief">{BRIEF[b.does]}{#if b.does === 'back'}<em class="twice">×2</em>{/if}</small>
        {#if b.helper}<span class="helper g-time" class:rocket={b.helper === 'cider'} title={NAMES[b.helper]}><img src={art(b.helper)} alt={NAMES[b.helper]} />{#if b.helper === 'cider'}<svg viewBox="0 0 10 16" width="8" shape-rendering="crispEdges" aria-hidden="true"><path fill="#e8edf5" d="M4 0h2v2h1v8H3V2h1z" /><path fill="#d8553f" d="M4 0h2v2H4zM1 8h2v4H1zM7 8h2v4H7z" /><path fill="#ffb45c" d="M4 11h2v5H4z" /></svg><em>{ROCKET}</em>{/if}</span>{/if}
        {#if b.who}<span class="who"><img src={art(b.who)} alt={NAMES[b.who]} />{#if b.lost}<em>+{b.lost}</em>{/if}</span>{/if}
      </li>
    {/each}
  </ol>
  {#key past.length}
    <div class="ring" class:ouch={blow?.lost}>
      <div class="boss {over ? 'down' : now}">
        {#if !over && now === 'spikes'}<svg class="behind" viewBox="-70 -60 140 120" aria-hidden="true">{#each Array(14) as _, i (i)}<path d="M-9 -38L0 -60L9 -38z" transform="rotate({(i / 14) * 360})" fill={i % 2 ? '#ffd15c' : '#ff9b45'} />{/each}</svg>{/if}
        <img class:hurt={!!blow?.hurt} src={art(p.art)} alt={p.name} />
        {#if !over && now === 'front'}<svg class="over" viewBox="0 0 100 60" aria-hidden="true"><path d="M8 4h84v44l-42 10L8 48z" fill="#8fa6c4" stroke="#dfe8f5" stroke-width="3" /><path d="M50 6v50" stroke="#5f7592" stroke-width="3" /></svg>
        {:else if !over && now === 'slam'}<svg class="over arm" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#2a1712" stroke-width="3" stroke-linejoin="round"><path d="M34 0h32v34H34z" fill="#6b7688" /><path d="M28 26h44v14H28z" fill="#8fa6c4" /><path d="M18 40h64v30q0 6-6 6H24q-6 0-6-6z" fill="#ff6f55" /><path d="M20 62h15v24q0 6-7.500 6T20 86zM35 62h15v28q0 6-7.500 6T35 90zM50 62h15v28q0 6-7.500 6T50 90zM65 62h15v24q0 6-7.500 6T65 86z" fill="#ff9b86" /></g></svg>
        {:else if !over && (now === 'yawn' || (f.stunned && now === 'open'))}<b class="sign" style:color={MOVES[now][2]}>{now === 'open' ? '✦ ✧ ✦' : 'Zzz'}</b>
        {:else if !over && now === 'back'}<b class="sign twice">×2</b>{/if}
      </div>
      {#if blow?.hurt}<b class="fly dealt">−{blow.hurt}</b>{/if}
      {#if blow?.lost}<b class="fly lost">+{blow.lost} rounds</b>{/if}
      <p class:bad={blow?.lost}>{over ? 'Down it goes!' : blow?.text || p.name}</p>
      <div class="hp"><i style:width="{(Math.max(0, f.hp) / p.hp) * 100}%"></i><span>{Math.max(0, f.hp)} of {p.hp}</span></div>
      <p class="now" style:--c={MOVES[now][2]}>{#if !over}<b>{nameOf(now, helperIn(p, crew, f.round), f.stunned)}</b> {MOVES[now][1]}{/if}</p>
    </div>
  {/key}
  <div class="seats g-pieces">
    {#each PLACES as place (place)}
      {@const id = seated(crew, place)}
      {@const up = !!id && canMove(f, id)}
      {@const next = up ? move(p, crew, f, id) : f}
      {@const more = duelTime(next) - duelTime(f)}
      {@const left = id && !over && !up ? (f.asleep[id] ?? 0) - f.round : 0}
      <button class={place} class:empty={!id} disabled={!up} onclick={() => id && play(id)}>
        <small class="place">{PLACE[place].name}{#if id === 'tofa'}<i>seasick</i>{/if}</small>
        {#if id}
          <img src={art(id)} alt={NAMES[id]} class:green={id === 'tofa'} />
          <span><b>{PLACE[place].act}</b><small>{left > 0 ? 'asleep' : place === 'talk' && now === 'slam' ? 'too late for that' : place === 'strike' && f.ready ? 'wound up' : twice(place) ? 'it looks away' : PLACE[place].about}</small></span>
          <span class="does">{#if left > 0}<em>{left} more {left === 1 ? 'round' : 'rounds'}</em>{:else if up}{#if f.hp > next.hp || place === 'strike'}<b>{#if twice(place)}<em class="twice">×2</em>{/if}{f.hp - next.hp} damage</b>{/if}<em class:bad={more > 1}>{more > 1 ? `hit: ${more} rounds` : '1 round'}</em>{/if}</span>
        {:else}<span class="nobody"><small>{PLACE[place].empty}</small></span>{/if}
      </button>
    {/each}
  </div>
</div>
{/snippet}
{#snippet goals()}<Goals {p} value={duelTime(f)} unit={duelTime(f) === 1 ? 'round' : 'rounds'} {most} {hours} />{/snippet}
{#snippet action()}<button class="go" disabled={!over} onclick={() => done(duelTime(f))}>Wave goodbye</button>{/snippet}
<Frame rule={RULE.duel} width={W} {hint} {board} {goals} {action} back={{ go: back, off: past.length < 2 }} moves={past.length} reached={over} />

<style>
  .duel { position: relative; }
  .duel img { object-fit: contain; }
  .bar { position: absolute; inset: 0 0 auto; display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; height: 92px; margin: 0; padding: 0; list-style: none; }
  .bar li { position: relative; display: grid; grid-template-rows: 14px 18px 17px 1fr; justify-items: center; align-items: center; padding: 2px 1px; background: #160d26ee; border: 2px solid #56438a; border-radius: 7px; line-height: 1.05; text-align: center; }
  .bar small { font-size: 12px; color: #a99bcb; }
  .bar b { font-size: 14px; color: var(--c); white-space: nowrap; }
  .bar .brief { display: flex; align-items: center; gap: 4px; color: #d6caef; white-space: nowrap; }
  /* It goes on like that. */
  .bar li:last-child { mask-image: linear-gradient(90deg, #000 30%, transparent); }
  .twice { padding: 0 5px; font-style: normal; font-weight: bold; line-height: 1.25; background: #86f0ac; border-radius: 5px; color: #12301f; }
  .does .twice { margin-right: 6px; font-size: 14px; }
  .bar em { font-style: normal; font-size: 13.5px; font-weight: bold; }
  .bar .here { background: #3a2a1cf2; border-color: var(--gold); }
  .bar .help { border-color: #86f0ac; border-style: dashed; }
  .bar .help.here { border-color: var(--gold); }
  .bar .gone { background: #160d26a8; border-color: #3b2d60; border-style: solid; }
  .bar .gone small, .bar .gone b { opacity: 0.5; }
  .helper, .who { grid-row: 4; display: flex; align-items: center; gap: 3px; border-radius: 7px; }
  .helper em { color: #ffd9a0; }
  .bar img { width: 34px; height: 32px; }
  .rocket { gap: 2px; }
  /* Once the round is over it is about who has moved. Whoever helped stays small in the corner. */
  .gone .helper { grid-row: auto; position: absolute; right: -4px; top: -7px; }
  .gone .helper img { width: 21px; height: 21px; }
  .gone .helper svg, .gone .helper em { display: none; }
  .who em { color: #ff8a73; }
  .ring { position: absolute; left: 0; top: 98px; width: 470px; height: 304px; display: grid; justify-items: center; align-content: end; gap: 3px; border-radius: 8px; }
  .ouch { animation: ouch 0.5s; }
  @keyframes ouch { 0%, 60% { background: #a8322499; } 15% { transform: translateX(-7px); } 30% { transform: translateX(7px); } 45% { transform: translateX(-4px); } }
  .boss { position: relative; display: grid; place-items: center; width: 300px; height: 204px; }
  .boss img { position: relative; width: 190px; height: 180px; filter: drop-shadow(0 8px 3px #0008); }
  .boss svg { position: absolute; }
  .behind { inset: 0; }
  .over { width: 164px; bottom: 4px; }
  /* The fist is up. It comes down on whoever moves. */
  .arm { width: 96px; bottom: auto; top: -4px; right: 0; animation: arm 0.9s infinite; }
  @keyframes arm { 0%, 55% { transform: translateY(0); } 70% { transform: translateY(26px); } 100% { transform: translateY(0); } }
  .back img { transform: scaleX(-1); filter: brightness(0.65); }
  .sign.twice { color: #12301f; text-shadow: none; }
  .sign { position: absolute; top: 2px; right: 6px; font-size: 27px; text-shadow: 0 0 5px #000; }
  .down img { transform: rotate(82deg) translate(20px, 0); filter: brightness(0.6); transition: transform 0.3s; }
  .hurt { animation: hurt 0.35s; }
  @keyframes hurt { 0% { filter: brightness(3); } 40% { translate: 8px 0; } }
  .fly { position: absolute; top: 34px; font-size: 27px; text-shadow: 0 2px 3px #000, 0 0 6px #000; animation: fly 1.3s forwards; pointer-events: none; }
  .dealt { left: 72%; z-index: 1; color: var(--gold); }
  .lost { right: 70%; color: #ff8a73; }
  @keyframes fly { 70% { opacity: 1; } to { translate: 0 -26px; opacity: 0; } }
  .ring p { position: relative; z-index: 1; font-weight: bold; color: var(--gold); text-shadow: 0 0 4px #000, 0 0 4px #000; }
  .bad, .ring .bad { color: #ff8a73; }
  .ring .now { display: grid; grid-auto-flow: column; align-items: center; justify-content: center; gap: 8px; width: 440px; height: 32px; font-weight: normal; color: #e6dcf8; background: #160d26ee; border: 2px solid var(--c); border-radius: 7px; text-shadow: none; }
  .now b { font-size: 17px; color: var(--c); }
  .hp { position: relative; width: 440px; height: 21px; background: #0c0818; border: 1px solid #56438a; border-radius: 6px; overflow: hidden; text-align: center; }
  .hp i { position: absolute; inset: 0 auto 0 0; background: var(--hot); }
  .hp span { position: relative; font-size: 14px; font-weight: bold; text-shadow: 0 1px 2px #000; }
  .seats { position: absolute; right: 0; top: 98px; width: 282px; display: grid; grid-auto-rows: 71px; gap: 6px; border-radius: 8px; }
  .seats button { position: relative; display: grid; grid-template: 17px 1fr / 46px 1fr auto; align-items: center; column-gap: 7px; padding: 3px 9px 5px 13px; line-height: 1.14; text-align: left; overflow: hidden; }
  .seats button::before { content: ''; position: absolute; inset: 0 auto 0 0; width: 6px; background: var(--seat); }
  .seats button:disabled { opacity: 1; background: #241a3d; color: #a79bc4; }
  .seats button:disabled img { filter: brightness(0.55); }
  .strike { --seat: #ff8a5c; }
  .block { --seat: #7fb2ff; }
  .wind { --seat: #ffd15c; }
  .talk { --seat: #f0a0cc; }
  .place { grid-column: 1 / -1; font-weight: bold; letter-spacing: 0.03em; color: var(--seat); }
  .seats img { justify-self: center; width: 44px; height: 42px; }
  .seats .green:not(button:disabled .green) { filter: sepia(0.45) hue-rotate(52deg) saturate(1.5); }
  .seats span { display: grid; gap: 1px; }
  .seats b { font-size: 16px; }
  .seats small { font-size: 13px; color: var(--dim); }
  .seats .place { font-size: 12.5px; color: var(--seat); }
  .place i { margin-left: 8px; font-style: normal; font-weight: normal; color: #b6e08a; }
  .seats .empty, .seats .empty:disabled { background: #160d26a8; border-style: dashed; }
  .nobody { grid-column: 1 / -1; }
  .does { justify-items: end; font-size: 14px; }
  .seats .does b { font-size: 14px; color: var(--gold); }
  .does em { font-style: normal; }
  .does .bad { color: #ff8a73; }
  @media (prefers-reduced-motion: reduce) { .arm, .ouch, .hurt { animation: none; } }
</style>
