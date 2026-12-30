<script lang="ts">
  import { onMount, setContext } from 'svelte'
  import Painting from '../journey/Painting.svelte'
  import { c, meteor, mix, stars, veil } from '../journey/draw'
  import Bar from './games/Bar.svelte'
  import Boss from './games/Boss.svelte'
  import Forge from './games/Forge.svelte'
  import Reactor from './games/Reactor.svelte'
  import Cheer from './Cheer.svelte'
  import Footer from './Footer.svelte'
  import Heart from './Heart.svelte'
  import Heroes from './Heroes.svelte'
  import Map from './Map.svelte'
  import Pic from './Pic.svelte'
  import Records from './Records.svelte'
  import TypeIcon from './TypeIcon.svelte'
  import Way from './Way.svelte'
  import Arena from '../shore/games/Arena.svelte'
  import Attic from '../shore/games/Attic.svelte'
  import Claw from '../shore/games/Claw.svelte'
  import Duel from '../shore/games/Duel.svelte'
  import Fire from '../shore/games/Fire.svelte'
  import Lure from '../squelch/games/Lure.svelte'
  import Story from '../squelch/games/Story.svelte'
  import Worm from '../squelch/games/Worm.svelte'
  import { CHAPTERS, ITEMS, TRIALS, TYPES, aboutOf, node, typeOf } from './content'
  import * as E from './engine'
  import { paintOf } from './scenes'
  import { bills, h, store } from './store.svelte'

  const g = $derived(store.g)
  const chapter = $derived(store.chapter)
  const scene = $derived(g.scene ? chapter.scenes[g.scene] : null)
  const goal = $derived(E.milestone(g))
  const at = $derived(node(g.run.to ?? g.run.at))
  const left = $derived(g.run.h / E.dayOf(g))
  const learns = $derived(g.reunions > 0)
  /** The bar opens, the hammer comes down, the doors open: only then does anybody cheer. */
  const opens = $derived(store.cheers && g.run.phase === 'work' && ['bar', 'forge', 'reactor'].includes(at.puzzle?.type ?? ''))
  /** A task is on the table, and nobody is looking at the plan instead. */
  const playing = $derived((g.run.phase === 'play' || opens) && store.tab === 'way')
  const trial = $derived(g.trial && TRIALS[g.trial.id])
  /** What every star takes here. */
  const hours = $derived([1, 2, 3].map((n) => ({ text: h(E.hoursOf(g, at.id, n)), late: E.hoursOf(g, at.id, n) > g.run.h, never: E.whyNot(g, at.id, n) === 'trial', ...(at.marble?.stars === n && !g.marbles.includes(at.marble.id) && { marble: at.marble.id }) })))
  /** Leaving a challenge takes two clicks. */
  let sure = $state(false)
  function leave() {
    if (!sure) return void ((sure = true), setTimeout(() => (sure = false), 4000))
    sure = false
    store.leave()
  }
  /** What a scene says, where that depends on how it went. */
  const lines = $derived(
    g.scene === 'miles' ? [`From ${node(chapter.start).name.replace('The ', 'the ')} to ${node(chapter.end).name} in ${h(g.best!)}. That is milestone ${E.miles(g)} of ${E.MILES.count}.`, `All ways are ${Math.round(E.miles(g) * E.MILES.each * 100)} % shorter from now on. In every chapter, for good.`]
    : g.scene === 'won' && trial ? [trial.won, `${ITEMS[trial.gives].name} on every run through ${chapter.place}, for good: ${aboutOf(g.chapter, trial.gives)}.`]
    : g.scene === 'end' ? [...scene!.lines, ...store.waiting.slice(0, 1).map((id) => `${CHAPTERS[TRIALS[id].chapter].name} has a challenge for you now: ${TRIALS[id].name}.`)]
    : (scene?.lines ?? []),
  )

  // Every game explains itself the first time, and once more for whoever asks.
  setContext('tutor', { get step() { return store.step }, get count() { return store.count }, next: () => store.task && store.explain(store.task), again: () => store.task && store.repeat(store.task) })
  /** Nothing to count yet. It would only be one more thing nobody understands. */
  const poor = $derived(!g.runs && !g.exp)

  onMount(() => {
    let last = performance.now()
    const timer = setInterval(() => {
      const now = performance.now()
      store.tick((now - last) / 1000)
      last = now
    }, 40)
    const keep = () => store.save()
    addEventListener('pagehide', keep)
    return () => (clearInterval(timer), removeEventListener('pagehide', keep))
  })
</script>

<main class:learns data-glow={scene ? undefined : store.tab === 'heart' ? store.lesson?.show : store.tip?.show}>
  <header class="panel bar">
    {#if store.chapters.length > 1}
      <div class="chapters" title={trial ? 'Finish or leave the challenge first' : ''}>
        {#each store.chapters as id (id)}<button class:on={id === g.chapter} class:wants={id === store.fresh && id !== g.chapter && !trial} disabled={!!trial} aria-current={id === g.chapter} title={CHAPTERS[id].name} onclick={() => store.visit(id)}>{id}{#if id === g.chapter || id === store.fresh}{' '}<small>{CHAPTERS[id].name}</small>{/if}</button>{/each}
      </div>
    {/if}
    <div class="sky" title="Hours until the Meteor falls">
      <i style:width="{left * 100}%"></i>
      <span class="rock" style:left="calc({left * 100}% - {mix(20, 30, 1 - left)}px)"><Painting view={{ left: 0, top: 0, width: 60, height: 60 }} paint={(t) => { c.clearRect(0, 0, 60, 60); meteor(30, 30, mix(9, 21, 1 - left), t) }} /></span>
      <b>Meteor in {h(g.run.h)}{store.still ? ', paused' : ''}</b>
    </div>
    <span class="money" class:poor title="In the pocket, until the Meteor falls">{#key g.run.bills}<b>{bills(g.run.bills)}</b>{/key} Bills</span>
  </header>
  <header class="panel top">
    <span>{#if trial}<b>{trial.name}</b> <small>{trial.limit ? `Meteor ${Math.min(g.runs + 1, trial.limit)} of ${trial.limit}` : `Run ${g.runs + 1}`}</small>{:else if goal}Goal: {g.reunions ? `out of ${chapter.place}, ` : ''}stop <b>{goal.stop}</b>{g.reunions ? '' : ' before the Meteor falls'} {#if goal.best}<small>best so far: {goal.best}</small>{/if}{:else}{g.best === null ? `Out of ${chapter.place}.` : `Quickest run ${h(g.best)}.`} <small>{E.miles(g) < E.MILES.count ? `Next milestone ${E.mileAt(E.miles(g) + 1)} h, this` : 'This'} run so far {h(g.run.used)}</small>{/if}</span>
    {#if trial}<button class:bad={sure} onclick={leave}>{sure ? 'Give it up?' : 'Leave'}</button>{:else}<span class="dim">Run {g.runs + 1}</span>{/if}
  </header>
  {#if learns}
    <nav class:three={g.ended && !trial}>
      <button class:on={store.tab === 'way'} onclick={() => store.goOn()}>On the way</button>
      <button class:on={store.tab === 'heart'} class:wants={!trial && store.payable.length + store.asks.length > 0 && store.tab !== 'heart'} onclick={() => (store.tab = 'heart')}>{#if trial}The plan{:else}By heart <b>{store.free}</b>{/if}</button>
      {#if g.ended && !trial}<button class:on={store.tab === 'record'} onclick={() => (store.dropDraft(), (store.tab = 'record'))}>Records <b>{E.miles(g)}</b></button>{/if}
    </nav>
  {/if}
  <div class="board panel" class:trial class:away={playing}>
    <Map />
  </div>
  <!-- Beside it stays where the group is, whatever happens on the left. -->
  <div class="panel body">{#if learns && store.tab === 'heart'}<Heart />{:else if store.tab === 'record'}<Records />{:else}<Way />{/if}</div>
  {#if (g.run.phase === 'play' || opens) && at.puzzle}
    <!-- In place of the map. Only out of sight while somebody plans: whoever comes back finds the task as it was. -->
    <div class="panel body task" style:display={playing ? null : 'none'}><div class="game">
      <h2>{at.name} <small><TypeIcon type={typeOf(at.id)} size={15} /> {TYPES[typeOf(at.id)].name}. <span class:no={E.hoursOf(g, at.id) > g.run.h}>Without a star: {h(E.hoursOf(g, at.id))}{E.hoursOf(g, at.id) > g.run.h ? ', and the Meteor is here' : ''}</span></small></h2>
      {#if E.tooSlow(g, at.id)}<p class="slow"><b>What you know by heart comes {h(E.hoursOf(g, at.id, g.stars[at.id]) - g.run.h)} too late.</b> This time it is up to you.</p>{/if}
      {#key at.id}
        {#if at.puzzle.type === 'reactor'}<Reactor p={at.puzzle} />{:else if at.puzzle.type === 'forge'}<Forge p={at.puzzle} />{:else if at.puzzle.type === 'bar'}<Bar p={at.puzzle} />{:else if at.puzzle.type === 'boss'}<Boss p={at.puzzle} />
        {:else}
          {@const { crew } = $state.snapshot(g)}
          {@const most = E.possible(g, at.id)}
          {@const done = (value: number) => store.solve(value)}
          {#if at.puzzle.type === 'story'}<Story p={at.puzzle} {crew} {most} {done} {hours} />{:else if at.puzzle.type === 'worm'}<Worm p={at.puzzle} {crew} {most} {done} {hours} />
          {:else if at.puzzle.type === 'fire'}<Fire p={at.puzzle} {crew} {most} {done} {hours} />{:else if at.puzzle.type === 'attic'}<Attic p={at.puzzle} {crew} {most} {done} {hours} />{:else if at.puzzle.type === 'claw'}<Claw p={at.puzzle} {crew} {most} {done} {hours} />
          {:else if at.puzzle.type === 'square'}<Arena p={at.puzzle} {crew} {most} {done} {hours} />{:else if at.puzzle.type === 'duel'}<Duel p={at.puzzle} {crew} {most} {done} {hours} />{:else}<Lure p={at.puzzle} {crew} {most} {done} {hours} />{/if}
        {/if}
      {/key}
    </div></div>
  {/if}
  {#if store.cheers && !opens}<Cheer />{/if}
  <div class="panel crew"><Heroes /></div>
  <Footer />
  <!-- On top of whatever is large. -->
  {#if g.scene && scene}
    {#key `${g.chapter} ${g.scene}`}
      <div class="panel scene" role="dialog" aria-label={scene.title}>
        <Painting view={{ left: 0, top: 0, width: 448, height: 256 }} paint={paintOf(g.chapter, g.scene)} />
        <div class="text"><h1>{scene.title}</h1>{#each lines as l (l)}<p>{l}</p>{/each}
          {#if g.scene === 'won' && trial}<p class="prize"><Pic name={trial.gives} size={64} /><span>Done in {g.trial?.won} {g.trial?.won === 1 ? 'run' : 'runs'}.</span></p>{/if}
          {#if g.scene === 'end'}<p class="dim">{g.runs} runs, {Math.round(g.clock / 60)} minutes. The last run took {h(g.best ?? 0)}, and that can be done quicker.</p>{/if}
          <button class="go" onclick={() => store.closeScene()}>{scene.go}</button></div>
      </div>
    {/key}
  {:else if g.run.phase === 'fall'}
    <div class="panel fall"><Painting view={{ left: 0, top: 0, width: 448, height: 256 }} paint={(t) => { veil('#1a1230'); stars(0, 50); const p = 1 - g.run.sec / g.run.total; meteor(mix(330, 224, p), mix(20, 140, p), 20 + p ** 3 * 240, t); veil('#fff', Math.max(0, p * 5 - 4)) }} /></div>
  {/if}
</main>

<style>
  /* On the left the map or a task in its place, on the right where the group is. */
  main { --col: clamp(460px, 32vw, 600px); display: grid; grid-template: 'bar top' auto 'large side' minmax(0, 1fr) 'large crew' auto 'large foot' auto / minmax(0, 1fr) var(--col); gap: 9px; max-width: 1900px; margin: 0 auto; padding: 9px;
    /* What is large has the same shape in every window, wider than high. Below it there may be some room left. */
    height: max(690px, min(100vh, (min(100vw, 1900px) - var(--col) - 27px) * 0.7 + 73px)); }
  .learns { grid-template: 'bar top' auto 'large nav' auto 'large side' minmax(0, 1fr) 'large crew' auto 'large foot' auto / minmax(0, 1fr) var(--col); }
  .bar { grid-area: bar; }
  .crew { grid-area: crew; }
  main > :global(footer) { grid-area: foot; }
  .body { grid-area: side; }
  .board, .task, .scene, .fall { grid-area: large; }
  .away { visibility: hidden; }
  header { display: flex; align-items: center; gap: 14px; padding: 5px 12px; min-height: 46px; }
  .sky { position: relative; flex: 1; height: 26px; background: #0c0818; border: 2px solid var(--line); border-radius: 13px; text-align: center; line-height: 22px; }
  .sky i { position: absolute; inset: 0 auto 0 0; border-radius: 11px; background: linear-gradient(90deg, #2f6b4a, #5cc98c); }
  .sky b { position: relative; text-shadow: 0 1px 3px #000, 0 0 2px #000; }
  .rock { position: absolute; top: -13px; width: 48px; }
  .chapters { display: flex; gap: 5px; }
  .chapters button { min-height: 30px; padding: 3px 11px; font-weight: bold; white-space: nowrap; }
  .chapters small { color: inherit; }
  .money { min-width: 96px; text-align: right; }
  .poor { visibility: hidden; }
  .money b { display: inline-block; animation: coin 0.5s; }
  @keyframes coin { 30% { transform: scale(1.35); } }
  .money b { font-size: 21px; color: var(--gold); font-variant-numeric: tabular-nums; }
  .board { position: relative; overflow: hidden; background: #0d0819; }
  .trial { border-color: var(--gold); }
  .slow { align-self: center; padding: 6px 14px; background: #3b2230; border: 2px solid #ff8a73; border-radius: 8px; line-height: 1.3; }
  .prize { display: flex; align-items: center; gap: 14px; color: var(--gold); }
  .bad { background: #8a3524; border-color: #ff6f55; }
  .scene { z-index: 3; display: grid; grid-template-columns: 1.45fr 1fr; align-items: center; gap: 18px; padding: 18px; background: #120c24; }
  .text { display: grid; gap: 11px; font-size: 17px; }
  .text h1 { font-size: 25px; line-height: 1.15; }
  .text .go { justify-self: start; padding: 9px 20px; font-size: 18px; }
  .fall { z-index: 3; pointer-events: none; overflow: hidden; background: #1a1230; }
  .fall :global(canvas) { height: 100%; object-fit: cover; }
  .top { grid-area: top; justify-content: space-between; }
  small { font-weight: normal; font-size: 13px; color: var(--dim); }
  nav { grid-area: nav; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  .three { grid-template-columns: 1fr 1fr 1fr; }
  nav b { color: var(--gold); }
  .body { container: stage / size; display: flex; flex-direction: column; gap: 8px; overflow: hidden auto; }
  .game { --pad: 14px; display: flex; flex-direction: column; gap: 6px; height: 100%; padding: 11px var(--pad) 13px; }
  .game h2 { font-size: 26px; line-height: 1.2; text-align: center; }
  .game h2 small { margin-left: 10px; font-size: 14px; }
  .no { color: #ff8a73; }
</style>
