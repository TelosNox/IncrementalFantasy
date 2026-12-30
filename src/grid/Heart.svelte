<script lang="ts">
  // What the group knows by heart, and what it could learn. Memories come from everything that happens for the first time.
  import Icon from '../journey/Icon.svelte'
  import Guide from './Guide.svelte'
  import Pic from './Pic.svelte'
  import Stars from './Stars.svelte'
  import { ITEMS, SKILLS, TYPES, node, typeOf, type NodeId } from './content'
  import * as E from './engine'
  import { bills, h, lacks, store } from './store.svelte'

  const g = $derived(store.g)
  const isNode = (w: E.Lesson): w is NodeId => !E.isSkill(w) && !['train', 'practice'].includes(w)
  const ICONS = { train: 'auto', practice: 'guards' } as const
  const TEXT = $derived<Record<string, [string, string]>>({
    train: ['Sets off by itself', `After every Meteor, from the next one on. No click on ${node(node(store.chapter.start).to[0]).name} any more`],
    practice: ['Push-ups with Barrel', `The level rises all the time, like ${((g.practice + 1) * E.PRACTICE).toFixed(1)} Bills a second`],
  })
  const open = $derived(E.lessons(g))
  const price = $derived(E.stepPrice(g))
  const all = $derived(E.stepsOf(g))
  /** One place for every stop the group can walk by itself. */
  const slots = $derived(Array.from({ length: all }, (_, i) => store.plan[i] ?? null))
  /** The walking comes first, then what there is to do, then what makes it all quicker. */
  const tasks = $derived(open.filter(isNode))
  const quicker = $derived(open.filter((w) => w !== 'train' && !isNode(w)))
  /** Learned as far as it goes. It stays in sight, so that nobody looks for it. */
  const full = $derived(E.mastered(g))
  const end = $derived(store.forecast.at(-1))
  /** What the next stop would take and bring behind everything planned so far, with a handcart if there is one by then. */
  function brings(all: NodeId[]): string {
    const steps = E.forecast(g, [...g.plan, ...all]).slice(g.plan.length)
    const lack = steps.at(-1)?.lack
    if (lack) return lacks(lack)
    const hours = steps.length ? steps.reduce((n, s) => n + s.hours, 0) : all.reduce((n, id) => n + E.hoursOf(g, id), 0)
    const purse = all.reduce((n, id) => n + E.billsOf(id) - (node(id).cost ?? 0), 0)
    const items = all.flatMap((id) => (node(id).gives ? [ITEMS[node(id).gives!].name.toLowerCase()] : []))
    return [`${all.length > 1 ? `${all.length} stops: ` : ''}${h(hours)}`, purse ? `${purse > 0 ? '+' : '−'}${Math.abs(purse)} Bills` : '', ...items, all.some((id) => node(id).times) ? 'just once' : ''].filter(Boolean).join(', ')
  }
  let root: HTMLElement
  /** What is explained has to be in sight. Afterwards it all begins at the top again. */
  let shown = false
  $effect(() => {
    const show = store.lesson?.show
    if (show) root.querySelector(`.g-${show}`)?.scrollIntoView({ block: 'nearest' })
    else if (shown) root.scrollIntoView({ block: 'start' })
    shown = !!show
  })
  /** Per cent less time after so many lessons. */
  const less = (n: number) => Math.round((1 - E.TUNE.skill ** n) * 100)
</script>

{#snippet tag(cost: number)}<span class="price"><b>{cost}</b><small>{cost === 1 ? 'memory' : 'memories'}</small></span>{/snippet}
{#snippet steps(w: E.Lesson)}{@const p = E.progress(g, w)}{#if p}<em class:full={p.have >= p.of}>{p.have}/{p.of}</em>{/if}{/snippet}
{#snippet lesson(w: E.Lesson)}
  {@const cost = E.lessonPrice(g, w)!}
  <button class:can={cost <= store.free} disabled={cost > store.free} onclick={() => store.learn(w)}>
    {#if E.isSkill(w)}
      {@const helps = E.skillHelps(g, w)}
      {@const known = g.skills[w] ?? 0}
      <span class="icon"><Icon name={w} size={24} /></span>
      <span><b>{SKILLS[w]} {@render steps(w)}</b><small>{#if known}{less(known)} % less so far, then {less(known + 1)} %{:else}These ways take {less(1)} % less{/if}</small></span>
      <span class="helps">{#if helps.now}<b>{h(helps.now) === h(helps.then) ? '<1 h less' : `${h(helps.now)} → ${h(helps.then)}`}</b><small>on your last way</small>{:else}<small>none on your last way</small>{/if}</span>
    {:else if isNode(w)}
      <Pic name={node(w).art} size={30} />
      <span><b>{node(w).name}</b><small>{h(E.hoursOf(g, w, g.stars[w]))} → {h(E.hoursOf(g, w, g.stars[w]) * E.TUNE.heart)}, played manually {g.hand[w] ?? 0}× so far</small></span>
      <Stars n={g.stars[w] ?? 0} of={E.possible(g, w)} />
    {:else}
      <span class="icon"><Icon name={ICONS[w as keyof typeof ICONS]} size={22} color="#cbbcf0" /></span>
      <span><b>{TEXT[w][0]} {@render steps(w)}</b><small>{TEXT[w][1]}</small></span><i></i>
    {/if}
    {@render tag(cost)}
  </button>
{/snippet}

<div class="heart" bind:this={root}>
  {#if store.still}<p class="still"><b>The clock stands still in here.</b><button class="go" onclick={() => store.goOn()}>Go on</button></p>{/if}
  {#if g.trial}<p>A challenge starts manually, your plan for {store.chapter.place} stays at home. You can make a new one here at any time, or go without. A task runs by itself once you have solved it in here.</p>
  {:else}<p><b class="free">{store.free}</b> {store.free === 1 ? 'memory' : 'memories'} to spend. One for every first time, and one for every {E.TUNE.stops} stops of a run.</p>{/if}
  {#if store.lesson}<div class="tutor"><Guide text={store.lesson.text} count={store.lessons} next={() => store.explain('heart')} /></div>{/if}
  <h3>Walks by itself <small>Saves the clicks. Hours and Bills stay as they are</small></h3>
  <section class="plan g-plan">
    <b>Length {all}: the first {all} stops from {node(store.chapter.start).name.replace('The ', 'the ')} on, whichever way you like.</b>
    <ol class="slots">
      {#each slots as slot, i (i)}
        <li class:empty={!slot} title={slot ? node(slot).name : 'Not chosen yet'}><i>{i + 1}</i>{#if slot}<Pic name={node(slot).art} size={32} />{:else}?{/if}</li>
      {/each}
    </ol>
    {#if store.asks.length}
      <p class="ask"><b>Where is stop {g.plan.length + 1}?</b> {store.asks.length > 1 ? `The way splits behind ${node(g.plan.at(-1) ?? store.chapter.start).name}. ` : ''}You can change it at any time.</p>
      <div class="list two">
        {#each store.asks as q (q)}
          <button class="can" onclick={() => store.addStop(q)}><Pic name={node(q).art} size={30} /><span><b>{node(q).name}</b><small>{node(q).puzzle ? TYPES[typeOf(q)].name : brings(E.detour(g, q))}</small></span></button>
        {/each}
      </div>
    {:else if E.stopsLeft(g) > 0 && !store.draft}<p class="ask">Nobody has been behind {node(g.plan.at(-1) ?? store.chapter.start).name} yet. The next stop you find will be stop {g.plan.length + 1}.</p>{/if}
    <div class="head">
      {#if store.draft}
        <b>Click any place on the map to lead the way through it. Click a stop to end there.</b><button class="go" onclick={() => store.keepDraft()}>Keep it</button><button onclick={() => store.dropDraft()}>Never mind</button>
      {:else}<button onclick={() => store.startDraft()}>Choose another way</button>{/if}
    </div>
    {#if store.hint}<p class="ask">{store.hint}</p>{/if}
    {#if end}
      {#if end.lack}<p class="lack">{node(end.lack.id).name}: {lacks(end.lack)}. The group will stop and ask you.</p>
      {:else}<p>Behind the last of them you have <b>{h(end.h)}</b> and <b>{bills(end.purse)} Bills</b> left.</p>{/if}
    {/if}
    {#if !store.draft}
      <div class="list">
        {#if E.canBuyStep(g)}
          <button class:can={price <= store.free} disabled={price > store.free} onclick={() => store.buyStep()}>
            <span class="plus">+</span><span><b>Length {all + 1}</b><small>One stop farther without a click</small></span><i></i>{@render tag(price)}
          </button>
        {/if}
        {#if open.includes('train')}{@render lesson('train')}{/if}
      </div>
      {#if g.train && g.plan.length}<p><b class="yes">✓ Sets off by itself</b> after every Meteor{E.atStart(g) && !g.run.auto ? '. This run still waits for your click' : ''}.</p>{/if}
    {/if}
  </section>
  {#if tasks.length || g.learned.length}<h3>Knows the place by heart <small>Always with {E.isStrict(g) ? 'the stars of your first try' : g.trial ? 'your best stars of this challenge' : 'your best stars'}, in half the hours</small></h3>{/if}
  <div class="list g-tasks">
    {#each tasks as w (w)}{@render lesson(w)}{/each}
    {#each g.learned as id (id)}
      {@const more = E.possible(g, id) > (g.stars[id] ?? 0)}
      <div class="known"><Pic name={node(id).art} size={26} /><b>{node(id).name} ✓</b><Stars n={g.stars[id] ?? 0} of={E.possible(g, id)} />
        {#if !E.isStrict(g)}<button class:on={g.again.includes(id)} class:more onclick={() => store.again(id)}>{g.again.includes(id) ? 'Manual next time' : more ? 'More is possible now' : 'Play it again'}</button>{/if}</div>
    {/each}
  </div>
  {#if !g.trial}<h3>Goes quicker <small>For good, on every run</small></h3>{/if}
  {#if !g.trial}
    <div class="list g-quicker">
      {#each quicker as w (w)}{@render lesson(w)}{/each}
      {#each full as w (w)}
        <div class="known done"><span class="icon"><Icon name={E.isSkill(w) ? w : ICONS[w as keyof typeof ICONS]} size={22} color={E.isSkill(w) ? undefined : '#cbbcf0'} /></span>
          <span><b>{E.isSkill(w) ? SKILLS[w] : TEXT[w][0]} {@render steps(w)}</b><small>{E.isSkill(w) ? `These ways take ${less(g.skills[w]!)} % less` : `Like ${(g.practice * E.PRACTICE).toFixed(1)} Bills a second`}</small></span></div>
      {/each}
    </div>
  {/if}
</div>

<style>
  /* The line stays in sight while the panel moves to what it is about. */
  .tutor { position: sticky; top: 6px; z-index: 2; }
  .plan, .list { scroll-margin: 100px 0 12px; }
  .heart { display: grid; gap: 7px; padding: 10px; }
  .still { display: flex; justify-content: space-between; align-items: center; gap: 9px; color: var(--gold); }
  .free { font-size: 20px; color: var(--gold); }
  .plan { display: grid; gap: 7px; padding: 7px 9px; background: #17352a; border: 2px solid #3f7d5c; border-radius: 7px; }
  .head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .head b { flex: 1 1 200px; }
  .lack { color: #ff9c88; font-weight: bold; }
  h3 { font-size: 15px; color: var(--dim); }
  .list { display: grid; gap: 4px; }
  .list > button { display: grid; grid-template-columns: 32px 1fr auto 58px; align-items: center; gap: 9px; padding: 1px 8px; min-height: 42px; text-align: left; }
  .icon { display: grid; place-items: center; }
  .list span { display: grid; line-height: 1.15; }
  .list .helps { justify-items: end; }
  .helps b { color: var(--life); }
  small { font-size: 13px; color: var(--dim); }
  .two { grid-template-columns: 1fr 1fr; }
  .two > button { grid-template-columns: 32px 1fr; }
  .can { border-color: var(--life); }
  .list .price { justify-items: center; }
  .price b { font-size: 19px; line-height: 1; color: var(--gold); }
  .price small { font-size: 12px; }
  .slots { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 4px 0 0 4px; list-style: none; }
  .slots li { position: relative; display: grid; place-items: center; width: 46px; height: 44px; background: #2f6b4a; border: 2px solid var(--life); border-radius: 8px; }
  .slots .empty { background: none; border: 2px dashed var(--gold); font-size: 21px; font-weight: bold; color: var(--gold); }
  .slots i { position: absolute; top: -5px; left: -5px; min-width: 18px; font-style: normal; font-size: 12px; font-weight: bold; line-height: 18px; text-align: center; color: #10251a; background: var(--life); border-radius: 9px; }
  .slots .empty i { background: var(--gold); }
  .ask { color: var(--gold); }
  .yes { color: var(--life); }
  .plus { font-size: 26px; font-weight: bold; color: var(--gold); text-align: center; }
  .known { display: grid; grid-template-columns: 28px 1fr auto auto; align-items: center; gap: 9px; padding: 2px 4px; }
  .known button { font-size: 13px; padding: 3px 9px; }
  .more { border-color: var(--life); }
  .done { grid-template-columns: 32px 1fr; padding: 1px 10px; min-height: 42px; background: #17352a; border: 2px solid #3f7d5c; border-radius: 7px; }
  em { font-style: normal; font-size: 14px; color: var(--gold); }
  .full { color: var(--life); }
</style>
