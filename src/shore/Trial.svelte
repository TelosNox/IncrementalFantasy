<script lang="ts">
  // The new games of the third chapter on their own: pick a board, pick who is there, play. No map, no hours.
  import { setContext } from 'svelte'
  import Stars from '../grid/Stars.svelte'
  import { art } from '../journey/draw'
  import { BOARDS, CREWS, NAMES, board, crewOf, crewsFor, peopleIn, type BoardId, type Crew } from './boards'
  import Arena from './games/Arena.svelte'
  import Attic from './games/Attic.svelte'
  import Claw from './games/Claw.svelte'
  import DuelGame from './games/Duel.svelte'
  import Fire from './games/Fire.svelte'
  import { starsFor, type Puzzle } from './puzzles'
  import { trial } from './progress.svelte'

  const PLACES: { name: string; about: string; types: Puzzle['type'][] }[] = [
    { name: 'The village', about: 'Which house do we save?', types: ['fire'] },
    { name: 'The attic', about: 'Where do we step next?', types: ['attic'] },
    { name: 'Fizz Saucer', about: 'One booth per run, later on.', types: ['claw', 'square'] },
    { name: 'The beach', about: 'A boss. Four fight, one friend helps.', types: ['duel'] },
  ]
  const UNIT: Record<Puzzle['type'], string> = { fire: 'houses', attic: 'finds', claw: 'happy friends', square: 'applause', duel: 'rounds' }
  let id = $state<BoardId>('village')
  let crew = $state<Crew>(3)
  /** Counts up for a fresh start. */
  let round = $state(0)
  let result = $state<{ value: number; stars: number; before: number | null } | null>(null)
  const b = $derived(board(id))
  const p = $derived(b.puzzle)
  const people = $derived(crewOf(crew))
  const most = $derived(starsFor(p, b.best[crew]))
  /** Who would make more stars possible. */
  const next = $derived(CREWS.find((n) => n > crew && starsFor(p, b.best[n]) > most))
  const joins = (n: Crew) => NAMES[crewOf(n)[n - 1]]

  function open(to: BoardId, n: Crew = board(to).crew) {
    id = to
    crew = n
    trial.show(board(to).puzzle.type)
    again()
  }
  function again() {
    result = null
    round++
  }
  function done(value: number) {
    const stars = starsFor(p, value)
    const before = trial.stars(id, crew)
    trial.did(id, crew, stars)
    result = { value, stars, before }
  }
  // Every game explains itself the first time, and once more for whoever asks.
  setContext('tutor', { get step() { return trial.step }, get count() { return trial.count }, next: () => trial.next(), again: () => trial.again() })
</script>

<main>
  <section class="pick">
    <h1>The Far Shore <small>New games, just to try</small></h1>
    {#each PLACES as place (place.name)}
      <div class="panel game" class:now={place.types.includes(p.type)}>
        <h2>{place.name} <small>{place.about}</small></h2>
        {#each BOARDS.filter((q) => place.types.includes(q.puzzle.type)) as q (q.id)}
          {@const n = id === q.id ? crew : q.crew}
          <button class:on={id === q.id} onclick={() => open(q.id)}><b>{q.puzzle.name}</b><span><Stars n={trial.stars(q.id, n) ?? 0} of={starsFor(q.puzzle, q.best[n])} size={16} /> <small>{trial.stars(q.id, n) === null ? 'not played yet' : `with ${peopleIn(q.puzzle, n).length} people`}</small></span></button>
        {/each}
      </div>
    {/each}
    <div class="panel who">
      <h2>Who is there?</h2>
      <div>
        {#each crewsFor(p) as n (n)}
          <button class:on={crew === n} onclick={() => open(id, n)}>
            <span>{#each peopleIn(p, n) as who (who)}<img src={art(who)} alt={NAMES[who]} height="26" />{/each}</span>
            <b>{n === 3 ? (p.type === 'duel' ? 'The first four' : 'The first three') : `and ${joins(n)}`}</b>{#if n === b.crew}<small>the first time here</small>{/if}
          </button>
        {/each}
      </div>
    </div>
  </section>
  <section class="play">
    <div class="panel body">
      <div class="title"><h2>{p.name}</h2>{#if !result}<button onclick={again}>Start again</button>{/if}</div>
      {#if result}
        <div class="result">
          <span class="group">{#each peopleIn(p, crew) as who, i (who)}<img src={art(who)} alt="" style:--i={i} class:glad={result.stars > 1} />{/each}</span>
          <Stars n={result.stars} of={most} size={56} />
          <b>{result.value} {UNIT[p.type]}</b>
          {#if result.before !== null && result.stars > result.before}<em>Better than ever with these people</em>{/if}
          {#if result.stars < most}<p>{most} {most === 1 ? 'star is' : 'stars are'} possible with these people.</p>
          {:else if next}<p>No more stars with these people. With {joins(next)} there is one more.</p>
          {:else}<p>These are all the stars there are.</p>{/if}
          <div><button class="go" onclick={again}>Play it again</button>{#if result.stars >= most && next}<button onclick={() => open(id, next)}>With {joins(next)}</button>{/if}</div>
        </div>
      {:else}
        {#key `${id} ${crew} ${round}`}
          {#if p.type === 'fire'}<Fire {p} crew={people} {most} {done} />{:else if p.type === 'attic'}<Attic {p} crew={people} {most} {done} />{:else if p.type === 'claw'}<Claw {p} crew={people} {most} {done} />{:else if p.type === 'duel'}<DuelGame {p} crew={people} {most} {done} />{:else}<Arena {p} crew={people} {most} {done} />{/if}
        {/key}
      {/if}
    </div>
  </section>
</main>

<style>
  main { display: grid; grid-template-columns: 400px minmax(0, 1fr); gap: 12px; max-width: 1700px; margin: 0 auto; padding: 12px; align-items: start; }
  section { display: flex; flex-direction: column; gap: 9px; }
  h1 { font-size: 25px; }
  h1 small { font-size: 15px; font-weight: normal; }
  h2 { font-size: 19px; line-height: 1.2; }
  h2 small { font-size: 14px; font-weight: normal; }
  small { color: var(--dim); }
  .game { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 9px 12px 11px; }
  .game h2 { grid-column: 1 / -1; }
  .now { border-color: #8a74c9; }
  .game button { display: grid; justify-items: center; gap: 2px; padding: 7px 6px; }
  .who { padding: 9px 12px 11px; }
  .who > div { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 7px; }
  .who button { display: grid; justify-items: center; align-content: start; gap: 3px; padding: 7px 3px; font-size: 14px; line-height: 1.2; }
  .who span { display: flex; flex-wrap: wrap; justify-content: center; gap: 1px; min-height: 54px; align-items: center; }
  .title { position: relative; min-height: 32px; text-align: center; }
  .title h2 { font-size: 26px; }
  .title button { position: absolute; right: 0; top: 0; padding: 2px 10px; }
  .body { --pad: 14px; container: stage / size; display: flex; flex-direction: column; gap: 6px; height: max(560px, min(100vh - 24px, (min(100vw, 1700px) - 436px) * 0.75)); padding: 11px var(--pad) 13px; }
  .result { flex: 1; display: grid; justify-items: center; align-content: center; gap: 12px; text-align: center; }
  .result b { font-size: 26px; color: var(--gold); }
  .result em { font-style: normal; font-weight: bold; color: var(--life); }
  .result div { display: flex; gap: 8px; }
  .result button { font-size: 17px; padding: 8px 18px; }
  .group { display: flex; justify-content: center; align-items: end; gap: 6px; }
  .glad { animation: glad 0.45s calc(var(--i) * 0.09s) 3; }
  @keyframes glad { 50% { transform: translateY(-14px); } }
  @media (prefers-reduced-motion: reduce) { .glad { animation: none; } }
  @media (max-width: 1000px) { main { grid-template-columns: minmax(0, 1fr); } .play { order: -1; } .body { height: max(480px, min(100vh - 24px, 88vw)); } }
</style>
