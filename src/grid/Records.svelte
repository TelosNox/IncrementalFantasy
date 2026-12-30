<script lang="ts">
  // What there is to do in a chapter somebody has already left: be quicker, or do it again in another way.
  import { art } from '../journey/draw'
  import Icon from '../journey/Icon.svelte'
  import Pic from './Pic.svelte'
  import { CHAPTERS, CHAPTER_IDS, HEROES, ITEMS, TRIALS, aboutOf, node, opensAfter, trialsOf, type TrialId } from './content'
  import * as E from './engine'
  import { SYMBOLS, type HeroId } from './puzzles'
  import { h, store } from './store.svelte'

  const g = $derived(store.g)
  const got = $derived(E.miles(g))
  const next = $derived(got < E.MILES.count ? E.mileAt(got + 1) : null)
  /** The challenge somebody picks heroes for. */
  let picks = $state<TrialId | null>(null)
  let crew = $state<HeroId[]>([])
  /** A challenge that waits in an earlier chapter. */
  const waits = $derived(store.waiting[0])
  const last = CHAPTER_IDS.length
  /** What comes after this chapter, if it is there yet. */
  const onward = $derived(CHAPTER_IDS.find((id) => id === g.chapter + 1))
  const per = (n: number) => Math.round(n * E.MILES.each * 100)

  function dare(id: TrialId) {
    if (!TRIALS[id].crew) return store.dare(id)
    picks = picks === id ? null : id
    crew = []
  }
  const toggle = (who: HeroId, most: number) => (crew = crew.includes(who) ? crew.filter((q) => q !== who) : crew.length < most ? [...crew, who] : crew)
</script>

<div class="records">
  {#if onward}<section class="on"><p><b>Chapter {onward}: {CHAPTERS[onward].name}.</b> A new map, new people, level 0. Your marbles and your milestones come along.</p><button class="go" onclick={() => store.visit(onward!)}>{store.fresh === onward ? { 2: 'Out into the green', 3: 'Across the sea' }[onward as 2 | 3] : `Back to chapter ${onward}`}</button></section>{/if}
  {#if waits}<section class="on"><p><b>{CHAPTERS[TRIALS[waits].chapter].name} has a challenge for you now: {TRIALS[waits].name}.</b> Every chapter you leave opens one more in the ones before it.</p><button class="go" onclick={() => store.visit(TRIALS[waits].chapter)}>Go there</button></section>{/if}
  {#if !onward}<section class="on"><p><b>Chapter {last + 1} is not there yet.</b> Until then you can be quicker, here or in the chapters before. It helps everywhere.</p></section>{/if}
  {#if store.still}<p class="still"><b>The clock stands still in here.</b><button class="go" onclick={() => store.goOn()}>Go on</button></p>{/if}
  <h3>Be quicker <small>From {node(store.chapter.start).name.replace('The ', 'the ')} until {node(store.chapter.end).name} falls</small></h3>
  <section>
    {#if g.best === null}<p><b>Nobody has looked at the clock so far.</b> Beat {node(store.chapter.end).name} once more, then your time stands here.</p>
    {:else}<p>Quickest run: <b class="big">{h(g.best)}</b>{#if next !== null}. Next milestone: <b class="big">{next} h</b>{/if}</p>{/if}
    <ol>
      {#each Array(E.MILES.count) as _, i (i)}<li class:done={i < got} class:next={i === got}><b>{E.mileAt(i + 1)} h</b><small>{i < got ? '✓' : `−${per(1)} %`}</small></li>{/each}
    </ol>
    <p>{#if got}<b class="yes">All ways are {per(got)} % shorter, in every chapter.</b>{:else}Each milestone makes all ways {per(1)} % shorter, in every chapter.{/if}</p>
    <small>Only the hours you need count.{g.chapter === 1 ? ' Flowers and sandwiches do not help here.' : ''}{#each g.elsewhere.filter(Boolean) as n (n)}{' '}Another chapter adds {per(n)} %.{/each}</small>
  </section>
  {#if trialsOf(g.chapter).length}<h3>Do it differently <small>From level 0. No plan, and every task manually once</small></h3>{/if}
  {#each trialsOf(g.chapter) as id (id)}
    {@const t = TRIALS[id]}
    {@const won = g.trials[id]}
    {@const by = opensAfter(id)}
    {#if !E.isOpen(g, id)}
    <section class="trial shut"><svg viewBox="0 0 24 24" width="26" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.500" /><rect x="4" y="11" width="16" height="11" rx="2" fill="currentColor" /></svg>
      <div><b>{t.name}</b><span>Opens after {by > 4 ? 'the finale' : `chapter ${by}`}{by > last ? ' (still to come)' : ''}</span></div></section>
    {:else}
    <section class="trial" class:won>
      <Pic name={t.gives} size={42} />
      <div><b>{t.name}</b><span>{t.rule}</span><small class="prize">{won ? `✓ Done in ${won} ${won === 1 ? 'run' : 'runs'}. ` : ''}{ITEMS[t.gives].name} on every run here: {aboutOf(g.chapter, t.gives)}</small></div>
      <button class:go={!won && picks !== id} class:on={picks === id} onclick={() => dare(id)}>{won ? 'Again' : 'Try it'}</button>
      {#if picks === id && t.crew}
        <div class="crew">
          <p><b>Who goes?</b> Pick {t.crew}. The symbols count at reactors.</p>
          {#each g.crew as who (who)}<button class:on={crew.includes(who)} aria-pressed={crew.includes(who)} onclick={() => toggle(who, t.crew!)}><img src={art(who)} alt="" height="34" /><small>{HEROES[who].name}</small><i>{#each SYMBOLS[who] as k (k)}<Icon name={k} size={14} />{/each}</i></button>{/each}
          <button class="go set" disabled={crew.length !== t.crew} onclick={() => store.dare(id, crew)}>{crew.length === t.crew ? 'Off we go' : `${t.crew - crew.length} more`}</button>
        </div>
      {/if}
    </section>
    {/if}
  {/each}
  {#if trialsOf(g.chapter).some((id) => E.isOpen(g, id))}<small>Leave at any time. It all waits exactly where you left it.</small>{/if}
</div>

<style>
  .records { display: grid; gap: 8px; padding: 10px; }
  .still { display: flex; justify-content: space-between; align-items: center; gap: 9px; color: var(--gold); }
  h3 { font-size: 16px; }
  small { font-size: 13px; font-weight: normal; color: var(--dim); }
  section { display: grid; gap: 8px; padding: 9px 11px; background: #1d1536; border: 2px solid var(--line); border-radius: 8px; }
  .on { grid-template-columns: 1fr auto; align-items: center; border-color: var(--life); background: #17352a; }
  .big { font-size: 20px; color: var(--gold); }
  .yes { color: var(--life); }
  ol { display: grid; grid-template-columns: repeat(10, 1fr); gap: 3px; margin: 0; padding: 0; list-style: none; }
  li { display: grid; justify-items: center; padding: 4px 0; line-height: 1.2; font-size: 13px; background: #120d22; border: 2px solid var(--line); border-radius: 5px; }
  li small { font-size: 12px; }
  .done { background: #2f6b4a; border-color: var(--life); }
  .done small { color: var(--life); }
  .next { border-color: var(--gold); }
  .next b { color: var(--gold); }
  .trial { grid-template-columns: 42px 1fr auto; align-items: center; gap: 10px; }
  .trial > div { display: grid; line-height: 1.25; }
  .won { border-color: #3f7d5c; }
  .shut { padding-block: 6px; border-style: dashed; color: var(--dim); }
  .shut svg { justify-self: center; }
  .trial .prize { color: var(--gold); }
  .trial > .crew { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }
  .crew p, .crew .set { grid-column: 1 / -1; }
  .crew button { display: grid; justify-items: center; gap: 2px; padding: 4px 2px; }
  .crew img { max-width: 44px; object-fit: contain; }
  .crew i { display: flex; gap: 4px; height: 14px; }
</style>
