<script lang="ts">
  // After a reunion, two decisions that have nothing to do with each other: which station runs itself, and who has a post where.
  import { HEROES, KIND_INFO, RING, STATIONS, hero, type HeroId, type StationId } from './content'
  import { art } from './draw'
  import * as E from './engine'
  import { span, steps } from './format'
  import Icon from './Icon.svelte'
  import { store } from './store.svelte'

  const g = $derived(store.g)
  const before = store.g.posts
  let posts = $state<E.Posts>({ ...before })
  /** All that run themselves from now on: at first those that did before. */
  let auto = $state<StationId[]>([...store.g.auto])
  /** The order they were placed in: if there are too many, the last one goes. */
  let order = $state<StationId[]>(Object.keys(before) as StationId[])

  const due = $derived(E.postsDue(g))
  const places = $derived(E.postStations(g))
  const missing = $derived(due - Object.keys(posts).length)
  const guest = $derived(g.reunions <= HEROES.length - E.CREW ? E.heroes(g).at(-1) : undefined)
  const owed = $derived(E.owed(g))
  const free = $derived(E.freeStations(g))
  const open = $derived(RING.filter((s) => E.isOpen(g, s)))
  const mark = $derived(E.nextMark(g))

  /** Who loses the post if somebody else gets one. */
  function instead(s: StationId, h: HeroId): string {
    const next = placed(s, h).posts
    const gone = (Object.entries(posts) as [StationId, HeroId][]).filter(([q, x]) => x !== h && next[q] !== x)
    return gone.length ? `\nInstead of ${gone.map(([q, x]) => `${hero(x).name} (${STATIONS[q].name})`).join(', ')}` : ''
  }
  /** These posts after a click on somebody. */
  function placed(s: StationId, h: HeroId): { posts: E.Posts; order: StationId[] } {
    const rest = Object.fromEntries(Object.entries(posts).filter(([q, x]) => q !== s && x !== h)) as E.Posts
    let line = order.filter((q) => rest[q])
    if (posts[s] === h) return { posts: rest, order: line }
    if (line.length >= due) {
      delete rest[line.at(-1)!]
      line = line.slice(0, -1)
    }
    return { posts: { ...rest, [s]: h }, order: [...line, s] }
  }
  const tap = (s: StationId, h: HeroId) => ({ posts, order } = placed(s, h))
  const slots = $derived(g.auto.length + owed)
  const left = $derived(slots - auto.length)
  /** With every pick used, a new one can still be changed with one click. One from before has to be taken away first, so that it does not get lost. */
  const spareNew = $derived(auto.findLast((s) => !g.auto.includes(s)))
  const canPick = (s: StationId) => auto.includes(s) || ((g.auto.includes(s) || free.includes(s)) && (left > 0 || !!spareNew))
  function pick(s: StationId) {
    if (auto.includes(s)) auto = auto.filter((q) => q !== s)
    else auto = [...(left > 0 ? auto : auto.filter((q) => q !== spareNew)), s]
  }

  /** Everything is measured against the posts as they were. */
  const start = E.lookPosted(store.flat, before)
  const seen = new Map<string, string>()
  function brings(q: E.Posts): string {
    const key = JSON.stringify(Object.entries(q).sort())
    const known = seen.get(key)
    if (known) return known
    const { steps: n, saves } = E.effect(start, E.lookPosted(store.flat, q))
    const text = n ? steps(n) : saves >= 0.01 ? `saves ${span(saves)}` : saves <= -0.01 ? `costs ${span(-saves)}` : 'no change'
    seen.set(key, text)
    return text
  }
  const ready = $derived(missing <= 0)
</script>

<h3><i>1</i> What runs itself? <span class="hint">{left > 0 ? `${owed ? `${g.dejavu} Déjà vu: pick` : 'Pick'} ${left === 1 ? 'one more station' : `${left} more stations`}.` : owed ? 'All picked.' : !mark ? 'Everything there is a milestone for.' : g.dejavu >= mark ? `One more could, but it needs level ${E.TAKE_OVER} first. Pick it at the next reunion.` : `One more at ${mark} Déjà vu. You have ${g.dejavu}.`}</span></h3>
<p class="rule">New levels come by themselves, for double the crates, except every tenth. Click one to do it manually again and pick another.</p>
<div class="row">
  {#each open as s (s)}
    {@const has = auto.includes(s)}
    <button class:has class:wants={left > 0 && !has && canPick(s)} disabled={!canPick(s)} onclick={() => pick(s)}
      title={has ? 'Click to do it manually again' : canPick(s) ? 'Click to let it run itself' : free.includes(s) || g.auto.includes(s) ? 'Take another one away first' : `It has to be at level ${E.TAKE_OVER} first`}>
      <span><Icon name={s} size={15} /> {STATIONS[s].name}</span>
      <small>{#if has}<Icon name="auto" size={13} color="#86f0ac" /> runs itself{:else if free.includes(s) || g.auto.includes(s)}manual, level {g.ever[s]}{:else}from level {E.TAKE_OVER}{/if}</small>
    </button>
  {/each}
</div>
<h3><i>2</i> Who has a post? <span class="hint">{guest && missing > 0 ? `${hero(guest).name} joins. ` : ''}Five stay with you, {due === 1 ? 'one takes' : `${due} take`} a post.</span></h3>
<p class="rule">Any station will do, even one that does not run itself. But whoever has a post is neither on the train nor in the reactor.</p>
<div class="posts">
  {#each places as s (s)}
    {@const kind = STATIONS[s].helps}
    <section class:on={posts[s]} style:--c={STATIONS[s].color}>
      <b><Icon name={s} size={16} /> {STATIONS[s].name}{#if auto.includes(s)}&nbsp;<Icon name="auto" size={14} color="#86f0ac" />{/if}</b>
      <small title="This obstacle takes only a quarter of the time"><Icon name={kind} size={13} /> {kind === 'time' ? '' : KIND_INFO[kind].name} ÷{E.POST}</small>
      {#each E.heroes(g).filter((h) => E.fits(h, s)) as h (h)}
        {@const does = posts[s] === h ? 'has the post' : brings(placed(s, h).posts)}
        <button class="who" class:on={posts[s] === h} onclick={() => tap(s, h)} title="{hero(h).name}: {hero(h).skills.map((k) => KIND_INFO[k].name).join(' and ')}{posts[s] === h ? '' : instead(s, h)}">
          <img src={art(h)} alt="" /><span>{hero(h).name}<br /><small class:bad={/^(−|costs|no)/.test(does)} title="Compared with the posts as they were, once all your known levels are back">{does}</small></span>
        </button>
      {/each}
    </section>
  {/each}
</div>
<button class:go={left <= 0} class="end" disabled={!ready} onclick={() => store.remember(posts, auto)}>
  {missing > 0 ? `2: ${missing} ${missing === 1 ? 'post is' : 'posts are'} still empty` : left > 0 ? `Go on with ${left} ${left === 1 ? 'pick' : 'picks'} unused` : 'Everybody else jumps'}
</button>

<style>
  .hint { font-weight: normal; color: var(--gold); }
  h3 { font-size: 16px; }
  .rule { margin: 0; font-size: 14px; }
  h3 i { display: inline-block; width: 21px; border-radius: 50%; background: var(--gold); color: #2a1c33; font-style: normal; font-size: 14px; line-height: 21px; text-align: center; }
  .row { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 6px; }
  .row button { padding: 2px 4px; line-height: 1.2; font-size: 14px; white-space: nowrap; }
  .row small { display: block; color: var(--dim); }
  .row .has { border-color: #3f8f5f; background: #1f3a33; }
  .row .has small { color: var(--life); }
  .posts { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 6px; }
  section { display: grid; gap: 4px; align-content: start; padding: 4px 6px 6px; border-radius: 6px; border-top: 4px solid var(--c); background: #1a1230; }
  section.on { background: #3a2f5c; }
  .who { display: flex; align-items: center; gap: 5px; padding: 1px 5px 1px 3px; text-align: left; line-height: 1.15; font-size: 14px; white-space: nowrap; overflow: hidden; }
  .who img { height: 30px; width: 30px; object-fit: contain; }
  .who small { color: var(--life); }
  .who .bad { color: var(--dim); }
  .who.on small { color: var(--gold); }
  .end { justify-self: center; font-size: 17px; padding: 7px 18px; }
</style>
