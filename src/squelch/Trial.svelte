<script lang="ts">
  // The three new games on their own: pick a board, pick how many help, play. No map, no hours.
  import { art } from '../journey/draw'
  import Stars from '../grid/Stars.svelte'
  import { BOARDS, CREWS, NAMES, board, crewOf, type BoardId, type Crew } from './boards'
  import Footer from './Footer.svelte'
  import Lure from './games/Lure.svelte'
  import Story from './games/Story.svelte'
  import Worm from './games/Worm.svelte'
  import { diary } from './notes.svelte'
  import { starsFor } from './puzzles'

  const GAMES = [
    { type: 'story', name: 'The tall story', about: 'Where do we exaggerate?', art: 'claude' },
    { type: 'lure', name: 'The bird', about: 'How do we lure it in?', art: 'choco_milk' },
    { type: 'worm', name: 'The snake', about: 'How do we get past?', art: 'worm' },
  ] as const
  let id = $state<BoardId>('life')
  let crew = $state<Crew>(3)
  /** Counts up for a fresh start. */
  let round = $state(0)
  let result = $state<{ value: number; stars: number; before: number | null } | null>(null)
  let since = performance.now()
  const b = $derived(board(id))
  const p = $derived(b.puzzle)
  const people = $derived(crewOf(crew))
  const most = $derived(starsFor(p, b.best[crew]))
  /** Who would make more stars possible. */
  const next = $derived(CREWS.find((n) => n > crew && starsFor(p, b.best[n]) > most))

  function open(to: BoardId, n: Crew = board(to).crew) {
    id = to
    crew = n
    again()
  }
  function again() {
    result = null
    round++
    since = performance.now()
  }
  function done(value: number) {
    const stars = starsFor(p, value)
    const before = diary.stars(id, crew)
    diary.did({ board: id, crew, value, stars, sec: (performance.now() - since) / 1000 })
    result = { value, stars, before }
  }
</script>

<main>
  <section class="pick">
    <h1>The Squelchlands <small>Three new games, just to try them</small></h1>
    {#each GAMES as game (game.type)}
      <div class="panel game" class:now={p.type === game.type}>
        <img src={art(game.art)} alt="" />
        <div><h2>{game.name}</h2><p class="dim">{game.about}</p></div>
        {#each BOARDS.filter((q) => q.puzzle.type === game.type) as q (q.id)}
          {@const n = id === q.id ? crew : q.crew}
          <button class:on={id === q.id} onclick={() => open(q.id)}><b>{q.puzzle.name}</b><Stars n={diary.stars(q.id, n) ?? 0} of={starsFor(q.puzzle, q.best[n])} size={17} /><small>{diary.stars(q.id, n) === null ? 'not played yet' : `with ${n} people`}</small></button>
        {/each}
      </div>
    {/each}
    <div class="panel who">
      <h2>Who is there?</h2>
      <div>
        {#each CREWS as n (n)}
          <button class:on={crew === n} onclick={() => open(id, n)}>
            <span>{#each crewOf(n) as who (who)}<img src={art(who)} alt={NAMES[who]} height="26" />{/each}</span>
            <b>{n === 3 ? 'The first three' : `and ${NAMES[crewOf(n)[n - 1]]}`}</b>{#if n === b.crew}<small>as you get here in the chapter</small>{/if}
          </button>
        {/each}
      </div>
    </div>
    <Footer {id} {crew} />
  </section>
  <section class="play">
    <div class="panel body">
      <div class="title"><h2>{p.name}</h2>{#if !result}<button onclick={again}>Start again</button>{/if}</div>
      {#if result}
        <div class="result">
          <Stars n={result.stars} of={most} size={52} />
          <b>{result.value} {p.type === 'worm' ? 'steps' : p.type === 'lure' ? 'greens' : 'applause'}</b>
          {#if id === 'life'}<p class="dim">Everybody claps. Tofa looks at her shoes.</p>{/if}
          {#if result.before !== null && result.stars > result.before}<em>Better than ever with these people</em>{/if}
          {#if result.stars < most}<p>{most} {most === 1 ? 'star is' : 'stars are'} possible with these people.</p>
          {:else if next}<p>No more stars with these people. With {NAMES[crewOf(next)[next - 1]]} there is one more.</p>
          {:else}<p>These are all the stars there are.</p>{/if}
          <div><button class="go" onclick={again}>Play it again</button>{#if result.stars >= most && next}<button onclick={() => open(id, next)}>With {NAMES[crewOf(next)[next - 1]]}</button>{/if}</div>
        </div>
      {:else}
        {#key `${id} ${crew} ${round}`}
          {#if p.type === 'story'}<Story {p} crew={people} {most} {done} />{:else if p.type === 'worm'}<Worm {p} crew={people} {most} {done} />{:else}<Lure {p} crew={people} {most} {done} />{/if}
        {/key}
      {/if}
    </div>
  </section>
</main>

<style>
  main { display: grid; grid-template-columns: 460px minmax(0, 1fr); gap: 12px; max-width: 1700px; margin: 0 auto; padding: 12px; align-items: start; }
  section { display: flex; flex-direction: column; gap: 9px; }
  h1 { font-size: 25px; }
  h1 small { font-size: 15px; font-weight: normal; color: var(--dim); }
  h2 { font-size: 19px; line-height: 1.2; }
  .game { display: grid; grid-template-columns: 52px 96px 1fr 1fr; gap: 8px; align-items: center; padding: 10px 12px; }
  .game > img { justify-self: center; height: 52px; max-width: 52px; object-fit: contain; }
  .now { border-color: #8a74c9; }
  .game button { display: grid; justify-items: center; gap: 3px; padding: 9px 6px; }
  small { color: var(--dim); }
  .who { padding: 10px 12px; }
  .who > div { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 7px; }
  .who button { display: grid; justify-items: center; align-content: start; gap: 3px; padding: 8px 4px; line-height: 1.2; }
  .who span { display: flex; flex-wrap: wrap; justify-content: center; gap: 1px; min-height: 54px; align-items: center; }
  .title { position: relative; min-height: 32px; text-align: center; }
  .title h2 { font-size: 26px; }
  .title button { position: absolute; right: 0; top: 0; padding: 2px 10px; }
  .body { --pad: 14px; container: stage / size; display: flex; flex-direction: column; gap: 6px; height: max(640px, min(100vh - 24px, (min(100vw, 1700px) - 496px) * 0.7)); padding: 11px var(--pad) 13px; }
  .result { flex: 1; display: grid; justify-items: center; align-content: center; gap: 12px; text-align: center; }
  .result b { font-size: 24px; color: var(--gold); }
  .result em { font-style: normal; font-weight: bold; color: var(--life); }
  .result div { display: flex; gap: 8px; }
  .result button { font-size: 17px; padding: 8px 18px; }
  @media (max-width: 1000px) { main { grid-template-columns: minmax(0, 1fr); } .play { order: -1; } }
</style>
