<script lang="ts">
  // The duel of words. First the textbook, then the stage: his line in one bubble, yours in the other, and the audience has its say.
  import { untrack } from 'svelte'
  import * as D from '../duel'
  import * as E from '../engine'
  import { hero } from '../content'
  import Painting from '../Painting.svelte'
  import { duelScene } from '../scenes'
  import { store } from '../store.svelte'

  let { p, ready }: { p: D.StagePuzzle; ready: boolean } = $props()

  const VIEW = { left: 0, top: 122, width: 448, height: 126 }
  const PAUSE = 2100
  const g = $derived(store.g)
  const book = $derived(g.book)
  let playing = $state(false)
  /** The comebacks you know, laid over the empty stage while it is up to you to open. Which line they belong to is for you to work out. */
  let peek = $state(false)
  /** The exchange that is just over, shown for a moment. */
  let last = $state<D.Turn | null>(null)
  let timer: ReturnType<typeof setTimeout> | undefined

  const x = $derived(D.exchange(p, book))
  const length = $derived(D.lengthOf(p))
  const n = $derived(p.turns.length)
  const foe = $derived(p.king ? 'The Dragon King' : hero(p.foe).name)
  /** Lines on stage right now: his, and yours. */
  const his = $derived(last ? (last.by === 'foe' ? D.PAIRS[last.pair].lines[last.line] : last.said === null ? D.NONSENSE[(p.seed + n) % D.NONSENSE.length] : D.PAIRS[last.said].back) : x?.by === 'foe' ? D.PAIRS[x.pair].lines[x.line] : '')
  const yours = $derived(last ? (last.by === 'you' ? D.PAIRS[last.pair].lines[0] : last.said === null ? D.STAMMER[(p.seed + n) % D.STAMMER.length] : D.PAIRS[last.said].back) : '')
  const crowd = $derived(!last ? '' : last.learned ? 'Oooh! Now you know that comeback, too.' : last.points ? 'Ha ha ha! The audience is yours.' : last.by === 'foe' && last.said !== null ? `Boo! Better: “${D.PAIRS[last.pair].back}”` : last.by === 'foe' ? 'Boo! But now you know the line. Try it on somebody.' : 'Ha ha ha! That one was his.')
  const paint = $derived(duelScene(p.foe, p.king, last ? (last.by === 'foe' ? 'you' : 'foe') : x?.by === 'foe' ? 'foe' : 'you', last ? last.points > 0 && !last.learned : null))
  const pages = $derived([...book.heard].sort((a, b) => Number(book.known.includes(b)) - Number(book.known.includes(a)) || a - b))

  function next() {
    clearTimeout(timer)
    last = null
  }
  function say(choice: number | null) {
    if (last) return next()
    last = store.speak(choice)
    if (last) timer = setTimeout(next, last.points && !last.learned ? PAUSE * 0.75 : PAUSE)
  }
  $effect(() => () => clearTimeout(timer))
  // Also when you left right after the last line and come back later.
  $effect(() => {
    if (!last && ready && n >= length) untrack(() => ((playing = false), store.play('stage')))
  })
</script>

{#if (playing || n > 0) && (x || last)}
  <div class="show">
    <div class="marks" title="{length} exchanges. The better the show, the more levels it is good for.">
      {#each Array.from({ length }) as _, i (i)}<i class:good={p.turns[i]?.points === 1} class:half={p.turns[i]?.learned} class:bad={p.turns[i]?.points === 0}></i>{/each}
    </div>
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div class="stage" onclick={() => last && next()}>
      <Painting view={VIEW} {paint} />
      {#if !last && x?.by === 'you'}
        {#if peek}<div class="known">{#each book.known as i (i)}<span>{D.PAIRS[i].back}</span>{/each}</div>{/if}
        <div class="turn"><b>Your turn: throw a line at {foe}.</b><button class:on={peek} onclick={() => (peek = !peek)}>{peek ? 'Close' : `Your ${book.known.length} comebacks`}</button></div>
      {/if}
      {#if yours}<p class="you" class:first={last?.by === 'you'}>{yours}</p>{/if}
      {#if his}<p class="foe" class:first={last?.by === 'foe' || !last}>{his}</p>{/if}
      {#if crowd}<p class="crowd" class:boo={!last?.points}>{crowd}</p>{/if}
    </div>
    <div class="options">
      {#if last}<button class="wide" onclick={next}>Go on</button>
      {:else if x?.by === 'foe' && !x.options.length}<button class="wide" disabled={!ready} onclick={() => say(null)}>You have no comeback for this. <b>Say something</b></button>
      {:else if x?.by === 'foe'}{#each x.options as i (i)}<button disabled={!ready} onclick={() => say(i)}>{D.PAIRS[i].back}</button>{/each}
      {:else if x}
        {#each x.options as i (i)}{@const old = book.known.includes(i)}<button disabled={!ready} onclick={() => say(i)}>{D.PAIRS[i].lines[0]}{#if !book.shows}<small class:new={!old}>{old ? 'you know the comeback: likely a point' : 'no comeback yet: likely you learn it'}</small>{/if}</button>{/each}
      {/if}
    </div>
  </div>
{:else}
  <div class="book">
    <p class="head"><b>Your textbook: {book.known.length} of {D.PAIRS.length} comebacks</b>
      <span>{p.king ? 'Tonight: the Dragon King. You have never heard his lines, but your comebacks fit.' : D.soldOut(book) ? 'Sold out. The show runs by itself.' : D.kingReady(book) ? `The Dragon King comes for level ${E.nextTenth(g, 'stage')}.` : 'Learn more comebacks, and the Dragon King will come.'}</span></p>
    <div class="pages asks">
      {#each pages as i (i)}<span><small>{D.PAIRS[i].lines[0]}</small><b class:open={!book.known.includes(i)}>{book.known.includes(i) ? D.PAIRS[i].back : 'You have no answer yet.'}</b></span>{/each}
    </div>
    <button class="go" disabled={!ready} onclick={() => ((playing = true), store.touch('stage'))}>{p.king ? 'Face the Dragon King' : `Curtain up, against ${foe}`}</button>
  </div>
{/if}

<style>
  .show, .book { display: grid; gap: 6px; }
  .marks { display: flex; gap: 6px; justify-content: center; }
  .marks i { width: 30px; height: 8px; border-radius: 4px; background: var(--line); }
  .marks .good { background: var(--life); }
  .marks .half { background: linear-gradient(90deg, var(--gold) 50%, var(--line) 50%); }
  .marks .bad { background: var(--hot); }
  .stage { display: grid; position: relative; border-radius: 8px; overflow: hidden; line-height: 0; }
  .turn { position: absolute; inset: 0 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 4px 4px 4px 9px; background: #1a1230d9; line-height: 1.15; font-size: 14px; }
  .turn button { padding: 3px 10px; font-size: 14px; }
  /* As high as the stage, and only a full textbook needs more. */
  .stage > :global(canvas), .known { grid-area: 1 / 1; }
  .known { position: relative; padding: 38px 10px 8px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2px 12px; align-content: start; background: #f6ead9; color: #2a1c33; line-height: 1.15; font-size: 13px; font-weight: bold; }
  .stage p { position: absolute; max-width: 47%; line-height: 1.15; font-size: 14px; font-weight: bold; padding: 4px 9px; border-radius: 10px; background: #fff; color: #2a1c33; animation: say 0.25s ease-out both; }
  .stage .you { left: 6px; top: 6px; }
  .stage .foe { right: 6px; top: 6px; background: #ffe9c9; }
  /* The answer comes a moment after the line. */
  .stage p:not(.first):not(.crowd) { animation-delay: 0.45s; }
  .stage .crowd { left: 50%; bottom: 4px; translate: -50% 0; max-width: 92%; width: max-content; background: #17301f; color: var(--life); animation-delay: 0.9s; }
  .stage .boo { background: #3a1624; color: #ffb3a4; }
  @keyframes say { from { opacity: 0; transform: scale(0.7); } }
  .options { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; align-content: start; min-height: 84px; }
  .options button { min-height: 39px; font-size: 14px; line-height: 1.15; padding: 3px 8px; }
  .options small { display: block; color: var(--dim); }
  .options .new { color: var(--gold); }
  .wide { grid-column: 1 / -1; }
  .head span { display: block; color: var(--gold); font-size: 14px; }
  .pages { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 12px; background: #f6ead9; color: #2a1c33; border-radius: 7px; padding: 8px 12px; min-height: 130px; max-height: 190px; overflow-y: auto; align-content: start; }
  .pages span { line-height: 1.15; font-size: 14px; }
  .pages small { display: block; color: #7a6480; }
  .pages .open { color: #b0563a; font-weight: normal; }
</style>
