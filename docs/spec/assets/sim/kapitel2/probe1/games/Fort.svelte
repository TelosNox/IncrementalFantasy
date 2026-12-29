<script lang="ts">
  import { art } from '../../journey/draw'
  import { HELP, NAMES } from '../boards'
  import Goals from '../Goals.svelte'
  import { covers, fortValue, hurts, type Fort, type HeroId, type Posts } from '../puzzles'

  let { p, crew, most, done }: { p: Fort; crew: HeroId[]; most: number; done: (value: number) => void } = $props()
  const SIZE = $derived(432 / p.w)
  let posts = $state<Posts>({})
  /** Who is in somebody's hand, and where the pointer is as long as it is held down. */
  let hand = $state<HeroId | null>(null)
  let drag = $state<{ x: number; y: number; from: [number, number]; moved: boolean } | null>(null)
  let over = $state<number | null>(null)
  /** Whose reach somebody is looking at. */
  let look = $state<HeroId | null>(null)
  /** How far the first one has come. */
  let coming = $state(-1)
  const going = $derived(coming >= 0)
  const at = (h: number, q: Posts = posts) => (Object.keys(q) as HeroId[]).find((id) => q[id] === h)

  /** Everybody as they would stand if the one in the hand went there. Whoever is there already swaps. */
  function moved(id: HeroId, house: number | null): Posts {
    const next = { ...posts }
    const old = next[id]
    const there = house === null ? undefined : at(house)
    delete next[id]
    if (there && there !== id) {
      delete next[there]
      if (old !== undefined) next[there] = old
    }
    if (house !== null) next[id] = house
    return next
  }
  const plan = $derived(hand && over !== null && !going ? moved(hand, over) : posts)
  const now = $derived(hurts(p, posts))
  const then = $derived(hurts(p, plan))
  const who = $derived(hand ?? look)
  const mine = $derived(new Set(who && plan[who] !== undefined ? covers(p, who, plan[who]) : []))
  const reached = $derived(then.slice(0, coming + 1).reduce((a, b) => a + b, 0))
  const way = $derived(p.path.map(([x, y]) => `${(x + 0.5) * SIZE} ${(y + 0.5) * SIZE}`).join('L'))

  const houseUnder = (x: number, y: number) => {
    const el = document.elementsFromPoint(x, y).find((q) => (q as HTMLElement).dataset?.house !== undefined) as HTMLElement | undefined
    return el ? Number(el.dataset.house) : null
  }
  function down(e: PointerEvent, id: HeroId) {
    if (going || e.button) return
    e.stopPropagation()
    // Somebody else is in the hand: this one makes room.
    if (hand && hand !== id && posts[id] !== undefined) return put(posts[id]!)
    if (hand === id) return void (hand = null)
    hand = id
    drag = { x: e.clientX, y: e.clientY, from: [e.clientX, e.clientY], moved: false }
  }
  function move(e: PointerEvent) {
    if (!drag) return
    drag.x = e.clientX
    drag.y = e.clientY
    drag.moved ||= Math.hypot(e.clientX - drag.from[0], e.clientY - drag.from[1]) > 6
    if (drag.moved) over = houseUnder(e.clientX, e.clientY)
  }
  function up(e: PointerEvent) {
    if (!drag) return
    const { moved: far } = drag
    drag = null
    if (!far || !hand) return
    posts = moved(hand, houseUnder(e.clientX, e.clientY))
    hand = over = null
  }
  function put(house: number) {
    if (!hand || going) return
    posts = moved(hand, house)
    hand = over = null
  }
  async function come() {
    hand = over = look = null
    for (let i = 0; i < p.path.length; i++) {
      coming = i
      await new Promise((r) => setTimeout(r, now[i] ? 230 : 130))
    }
    await new Promise((r) => setTimeout(r, 500))
    done(fortValue(p, posts))
  }
</script>

<svelte:window onpointermove={move} onpointerup={up} />
<div class="board" style:--s="{SIZE}px" style:height="{p.h * SIZE}px">
  <svg viewBox="0 0 {p.w * SIZE} {p.h * SIZE}">
    <path d="M{way}" fill="none" stroke="#8a6a3c" stroke-width={SIZE * 0.86} stroke-linejoin="round" stroke-linecap="square" />
    <path d="M{way}" fill="none" stroke="#c39b62" stroke-width="2" stroke-dasharray="4 7" />
  </svg>
  <!-- Where they come from, and where they want to go. -->
  {#if !going}<img class="bailiff still" src={art('guard')} alt="The company comes in here" style:translate="{p.path[0][0] * SIZE}px {p.path[0][1] * SIZE}px" />{/if}
  <img class="bailiff still" src={art('condo')} alt="The fort" style:translate="{p.path[p.path.length - 1][0] * SIZE}px {p.path[p.path.length - 1][1] * SIZE}px" />
  {#each p.path as [x, y], i (i)}
    <span class="step" class:mine={mine.has(i)} class:up={then[i] > now[i]} class:down={then[i] < now[i]} class:past={i <= coming} style:left="{x * SIZE}px" style:top="{y * SIZE}px"><b>{then[i] || ''}</b></span>
  {/each}
  {#each p.houses as [x, y], h (h)}
    {@const id = at(h, plan)}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <div class="house" class:free={!!hand && !going} class:over={over === h && !!hand} data-house={h} role="button" tabindex="0" aria-label="Balcony {h + 1}{id ? `: ${NAMES[id]}` : ''}" style:left="{x * SIZE}px" style:top="{y * SIZE}px"
      onclick={() => put(h)} onpointerenter={() => (over = h)} onpointerleave={() => (over = null)}>
      {#if id}<span class="hero" class:ghost={id === hand} role="presentation" onpointerdown={(e) => down(e, id)} onpointerenter={() => (look = id)} onpointerleave={() => (look = null)}><img src={art(id)} alt={NAMES[id]} draggable="false" /></span>{/if}
    </div>
  {/each}
  {#if going}<img class="bailiff" src={art('guard')} alt="The company" style:translate="{p.path[coming][0] * SIZE}px {p.path[coming][1] * SIZE}px" />{/if}
</div>
<div class="crew" style:--n={crew.length}>
  {#each crew as id (id)}
    <button class:on={hand === id} class:there={posts[id] !== undefined} disabled={going} onpointerdown={(e) => down(e, id)} onpointerenter={() => (look = id)} onpointerleave={() => (look = null)}>
      <img src={art(id)} alt="" height="34" draggable="false" /><b>{NAMES[id]}</b><small>{HELP.fort[id]}</small></button>
  {/each}
</div>
{#if drag?.moved && hand}<img class="held" src={art(hand)} alt="" style:left="{drag.x}px" style:top="{drag.y}px" />{/if}
<Goals {p} value={going ? reached : fortValue(p, plan)} was={going ? undefined : fortValue(p, posts)} unit="damage" {most} />
<button class="go" disabled={going || !Object.keys(posts).length} onclick={come}>{Object.keys(posts).length < crew.length ? `Let them come (${crew.length - Object.keys(posts).length} without a balcony)` : 'Let them come'}</button>

<style>
  .board { position: relative; width: 432px; margin: 0 auto; background: repeating-linear-gradient(0deg, #ffffff14 0 1px, transparent 1px var(--s)), repeating-linear-gradient(90deg, #ffffff14 0 1px, transparent 1px var(--s)), #241a3e; border-radius: 8px; overflow: hidden; touch-action: none; }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .step { position: absolute; display: grid; place-items: center; width: var(--s); height: var(--s); pointer-events: none; }
  .step b { font-size: 19px; color: #fff; text-shadow: 0 1px 2px #000, 0 0 4px #000; font-variant-numeric: tabular-nums; }
  .step::before { content: ''; position: absolute; inset: 5px; border-radius: 7px; border: 3px solid transparent; }
  .mine::before { border-color: var(--gold); background: #ffd15c2b; }
  .up b { color: #a8ffc5; }
  .down b { color: #ff9c88; }
  .past::before { background: #ff6f5566; }
  .house { position: absolute; display: grid; place-items: center; width: calc(var(--s) - 8px); height: calc(var(--s) - 8px); margin: 4px; background: #3d3163; border: 2px solid #ff9bc4; border-bottom-width: 6px; border-radius: 6px; }
  .free { cursor: pointer; border-color: var(--life); }
  .over { background: #2b5a43; }
  .hero { display: grid; place-items: center; width: 100%; height: 100%; cursor: grab; touch-action: none; }
  .hero img { max-width: 92%; max-height: 92%; }
  /* Only a preview: the click belongs to the balcony. */
  .ghost { opacity: 0.65; pointer-events: none; }
  .bailiff { position: absolute; left: 0; top: 0; width: var(--s); height: var(--s); object-fit: contain; padding: 8px; transition: translate 0.18s; }
  .still { opacity: 0.6; transition: none; pointer-events: none; }
  .crew { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 5px; }
  .crew button { display: flex; flex-direction: column; align-items: center; gap: 1px; min-height: 122px; padding: 4px 2px; line-height: 1.15; cursor: grab; touch-action: none; }
  .crew .there { background: #1f1638; }
  .crew .there:not(.on) img { opacity: 0.45; }
  .crew b { font-size: 13px; }
  .crew small { font-size: 12px; color: var(--dim); }
  .held { position: fixed; z-index: 30; width: 46px; margin: -23px; pointer-events: none; }
</style>
