<script lang="ts">
  // The open station: its little game, what a round costs and what it brings.
  import { KIND_INFO, STATIONS, breed, hero } from './content'
  import * as E from './engine'
  import { num, times } from './format'
  import Bar from './games/Bar.svelte'
  import Forge from './games/Forge.svelte'
  import Fort from './games/Fort.svelte'
  import Raid from './games/Raid.svelte'
  import Ranch from './games/Ranch.svelte'
  import Theater from './games/Theater.svelte'
  import Goods from './Goods.svelte'
  import Icon from './Icon.svelte'
  import Painting from './Painting.svelte'
  import { GUIDE } from './guide'
  import { complete } from './puzzles'
  import { STATION_SCENES, hatch } from './scenes'
  import { store } from './store.svelte'

  const VIEW = { left: 0, top: 16, width: 448, height: 236 }
  const SHOW_SEC = 1.9

  const g = $derived(store.g)
  const s = $derived(store.open)
  const def = $derived(STATIONS[s])
  const desk = $derived(E.deskOf(g, s))
  const p = $derived(g.puzzles[s])
  const price = $derived(E.priceOf(g, s))
  const ready = $derived(desk === 'ready')
  const known = $derived(desk === 'known')
  const n = $derived(p && !known ? E.stars(g, s) : 0)
  const auto = $derived(g.auto.includes(s))
  const who = $derived(g.posts[s])
  const crates = $derived(store.next.haul[s])
  const change = $derived(def.helps === 'time' ? `Meteor ${Math.round((1 - 1 / E.FORT_BONUS) * 100)} % slower` : `${KIND_INFO[def.helps].name} ${Math.round((1 - 1 / E.BASE) * 100)} % shorter`)
  /** Everything that helps against the obstacle, counted in levels of this station. */
  const parts = $derived.by(() => {
    if (def.helps === 'time') return []
    const h = E.helpAgainst(g, def.helps)
    const all: [string, number][] = [[def.name, h.station], ['Travellers', h.team], ['Practice', h.practice], ...(who ? [[hero(who).name, h.post] as [string, number]] : []), ...(h.finds > 1 ? [['Finds', h.finds] as [string, number]] : []), ...(g.reunions ? [['Déjà vu', h.dejavu] as [string, number]] : [])]
    return all.map(([name, f]): [string, number] => [name, Math.round(Math.log(f) / Math.log(E.BASE))])
  })
  const guide = $derived(p && !known ? store.guide : null)
  /** Levels a round is good for, by stars. */
  const good = (stars: number) => 1 + E.HOLDS[stars]
  const r = $derived(store.result)

  $effect(() => {
    if (!store.result && !g.puzzles[s]) store.prepare(s)
  })
  // The little scene closes by itself, a click closes it sooner.
  $effect(() => {
    if (!store.result) return
    const t = setTimeout(() => (store.result = null), SHOW_SEC * 1000)
    return () => clearTimeout(t)
  })

  const go = { raid: 'Storm the reactor', forge: 'Forge it', fort: 'Fire', ranch: 'Wait for the egg', bar: '', stage: '' }
  const scene = $derived(!r ? null : r.station === 'ranch' && r.pair ? hatch(`choco_${r.pair[0]}`, `choco_${r.pair[1]}`, `choco_${r.found ?? r.sold ?? r.pair[0]}`) : STATION_SCENES[r.station])
</script>

<section class="panel" style:--c={def.color} data-show={guide?.show}>
  {#if r && scene}
    <button class="show" onclick={() => (store.result = null)}>
      {#key r}<Painting view={VIEW} paint={(t) => scene((t * 4) / SHOW_SEC)} />{/key}
      <span class="won"><b>{STATIONS[r.station].name} {r.level}</b> {change}</span>
      <span class="got">
        {'★'.repeat(r.stars)}<i class="off">{'★'.repeat(4 - r.stars)}</i>
        {#if r.found}New: {breed(r.found).name}!{:else if r.sold}{breed(r.sold).name}, as ordered!{:else if r.station === 'ranch' && r.pair}Just another {breed(r.pair[0]).name}.{/if}
        {#if r.later}+{num(r.later.crates)} <Icon name="crate" /> in {r.later.runs} journeys{:else if r.back}+{num(r.back)} <Icon name="crate" color={STATIONS[r.station].color} /> back{:else if g.steady[r.station]}Good for {g.steady[r.station]} more {g.steady[r.station] === 1 ? 'level' : 'levels'}{/if}
        {#if r.gift}{r.gift.what === 'crates' ? `+${num(r.gift.amount)} crates` : `${r.gift.amount} × ${STATIONS[E.supplier(r.gift.station)].goods}`} for the {STATIONS[r.gift.station].name}{/if}
      </span>
      <span class="sent"><Goods from={r.station} size={26} /> to the {STATIONS[E.customer(r.station)].name}</span>
    </button>
  {:else}
    <header>
      <h2><Icon name={s} size={20} /> {def.name}{#if p && !known && !guide}<button class="why" title="How does this work?" onclick={() => store.explain()}>?</button>{/if}</h2>
      <span>Level {g.levels[s]} ▸ {g.levels[s] + 1}: <b>{change}</b></span>
    </header>
    {#if desk === 'locked'}
      <p class="mid">Opens in {E.placeName(def.opens)}.</p>
    {:else if known}
      <div class="mid">
        <p>What you know comes back by itself, for a fifth of the crates.</p>
        <span class="again"><i style:width="{(g.levels[s] / g.ever[s]) * 100}%"></i><b>{g.levels[s]} of {g.ever[s]}</b></span>
      </div>
    {:else if desk === 'steady'}
      <div class="mid">
        {#if g.steady[s]}<p>{s === 'stage' ? 'The show was good, and it keeps running. The next levels come by themselves.' : 'Your last answer was good. The next levels come by themselves.'}</p>
        <span class="again"><b>{g.steady[s]} more, up to level {g.levels[s] + g.steady[s]}</b></span>
        {:else}<p>Sold out, forever. The Dragon King has nothing left to say, and the show runs without you.</p>{/if}
      </div>
    {:else if desk === 'away'}
      <p class="mid">Everybody is out on the long job. Back with {g.errand!.crates} crates in {g.errand!.runs} {g.errand!.runs === 1 ? 'journey' : 'journeys'}.</p>
    {:else if p}
      {#if guide}
        <p class="task guide">
          <b>{store.line + 1}/{GUIDE[s].length}</b>
          <span>{typeof guide.text === 'string' ? guide.text : guide.text(p)}</span>
          <button onclick={() => store.go()}>{store.line + 1 < GUIDE[s].length ? 'Next' : 'Got it'}</button>
        </p>
      {:else}
        <p class="task">
          <span>{p.type === 'ranch' && p.order ? 'You have bred this one before. Who were the parents?' : def.task}</span>
        </p>
      {/if}
      <div class="game">
        {#if p.type === 'raid'}<Raid {p} />
        {:else if p.type === 'forge'}<Forge {p} />
        {:else if p.type === 'fort'}<Fort {p} />
        {:else if p.type === 'ranch'}<Ranch {p} />
        {:else if p.type === 'bar'}<Bar {p} {ready} />
        {:else}<Theater {p} {ready} />{/if}
      </div>
    {/if}
    {#if desk !== 'locked' && desk !== 'away'}
      <footer>
        <span class="price" class:short={!ready}>
          {num(g.supplies[s])} / {num(price)} <Icon name="crate" color={def.color} />
          {#if g.goods[s] && !known}<small class="half" title="Half price, thanks to a delivery from the {STATIONS[E.supplier(s)].name}"><Goods from={E.supplier(s)} size={18} /> ½ price</small>{/if}
        </span>
        {#if p && !E.PAYS[s] && !known}
          <span class="stars" title="You get this level either way. {s === 'stage' ? 'A good show keeps running: up to nine more levels come by themselves, but never a tenth one.' : 'A good answer stays good: up to three more levels come by themselves.'}">
            {#if s === 'stage'}<small>{p.type === 'stage' && p.turns.length ? `so far good for ${1 + E.holds(g, s)} ${E.holds(g, s) ? 'levels' : 'level'}` : `a good show is good for up to ${1 + E.holds(g, s, 4, 1)} ${E.holds(g, s, 4, 1) ? 'levels' : 'level'}`}</small>
            {:else if s === 'ranch'}<small>{p.type === 'ranch' && p.order ? 'right' : 'new bird'}: good for {good(4)} levels, else {good(1)}</small>
            {:else}<b>{'★'.repeat(n)}<i class="off">{'★'.repeat(4 - n)}</i></b> <small class:perfect={n === 4}>{n === 4 ? `perfect, good for ${good(4)} levels` : `good for ${good(n)} of ${good(4)} levels`}</small>{/if}
          </span>
        {/if}
        {#if !ready && g.runs > 0}
          <span class="dim">{crates ? `+${num(crates)} per journey` : `Your ${g.plan === 'farm' ? 'farming' : 'push'} brings nothing here`}</span>
        {:else if ready && go[s]}
          <button class="go big" disabled={!p || !complete(p)} onclick={() => store.play(s)}>{go[s]}</button>
        {/if}
      </footer>
      {#if auto && p && !known}<p class="small" class:dim={!E.yours(g, s)}><Icon name="auto" size={15} color="#86f0ac" /> {#if E.yours(g, s)}Level {g.levels[s] + 1} is up to you. After that it runs itself again.{:else}Runs itself, for {num(E.priceOf(g, s, true))} crates a level. You get it for half of that.{/if}</p>{/if}
    {/if}
    {#if desk !== 'locked' && g.runs > 0 && parts.length}
      <p class="parts" title="Everything that helps, counted in levels of the {def.name}"><Icon name={def.helps} size={15} /> Strength {parts.reduce((n, [, v]) => n + v, 0)} = {#each parts as [name, v], i (name)}{i ? ' + ' : ''}<span class:none={!v}>{name} {v}</span>{/each}</p>
    {/if}
  {/if}
</section>

<style>
  section { padding: 8px 12px; display: grid; grid-template-rows: auto; gap: 7px; align-content: start; border-top: 5px solid var(--c); min-height: 375px; }
  header { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 2px 12px; }
  h2 { font-size: 19px; }
  /* As high with the explanation as without. */
  .task { color: var(--gold); min-height: 38px; display: flex; align-items: center; justify-content: space-between; gap: 10px; line-height: 1.2; }
  .task > b { color: var(--ink); white-space: nowrap; }
  .guide { color: var(--ink); background: #17352a; border-radius: 7px; padding: 1px 4px 1px 9px; }
  .guide > b { color: var(--life); }
  .guide span { flex: 1; }
  .guide button { background: var(--life); border-color: var(--life); color: #10251a; font-weight: bold; padding: 3px 11px; }
  .perfect { color: var(--life); }
  .why { margin-left: 7px; padding: 0 7px; font-size: 14px; border-radius: 50%; color: var(--dim); }
  /* The same height for every game, so the button below never moves. */
  .game { min-height: 212px; display: grid; align-content: center; }
  .mid { display: grid; gap: 12px; justify-items: center; text-align: center; padding: 46px 16px; }
  .again { position: relative; width: min(100%, 340px); height: 30px; background: #120d1a; border-radius: 7px; overflow: hidden; display: grid; place-items: center; }
  .again i { position: absolute; inset: 0 auto 0 0; background: var(--c); opacity: 0.6; transition: width 0.3s; }
  .again b { position: relative; font-size: 17px; text-shadow: 0 1px 2px #000; }
  .big { font-size: 17px; padding: 8px 18px; }
  footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 12px; min-height: 42px; }
  .price { font-weight: bold; font-size: 17px; font-variant-numeric: tabular-nums; }
  .price.short { color: var(--hot); }
  .half { display: inline-flex; align-items: center; gap: 3px; margin-left: 6px; color: var(--life); }
  .stars { white-space: nowrap; }
  .off { font-style: normal; color: #5a4a86; }
  .stars b { color: var(--gold); font-size: 21px; letter-spacing: 1px; }
  .small { font-size: 13px; }
  .parts { font-size: 13px; color: var(--ink); border-top: 1px solid var(--line); padding-top: 5px; }
  .none { color: #7d6da4; }
  .show { position: relative; padding: 0; overflow: hidden; border-radius: 8px; display: block; width: 100%; }
  .show > span { position: absolute; left: 0; right: 0; text-align: center; text-shadow: 0 2px 0 #0c0914; background: #0c0914b8; padding: 4px 8px; }
  .won { top: 0; font-size: 19px; }
  .won b { color: var(--gold); font-size: 23px; }
  .got { bottom: 34px; font-size: 18px; font-weight: bold; }
  .sent { bottom: 0; height: 34px; color: var(--life); font-weight: bold; }
</style>
