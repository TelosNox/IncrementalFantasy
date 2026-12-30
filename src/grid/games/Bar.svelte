<script lang="ts">
  import { art } from '../../journey/draw'
  import Frame from '../../squelch/Frame.svelte'
  import Goals from '../Goals.svelte'
  import { HEROES } from '../content'
  import { BAR_HELP, FRIEND, pours, serve, takes, waits, type Bar } from '../puzzles'
  import { store } from '../store.svelte'

  let { p }: { p: Bar } = $props()
  const crew = $derived(store.g.crew)
  let order = $state<number[]>([])
  const served = $derived(serve(p, crew, order))
  const end = $derived(served.at(-1)?.to ?? 0)
  /** Long enough for the most patient guest. */
  const hours = $derived(Math.max(...p.guests.map((_, i) => waits(p, crew, i)), end) + 1)
  const sum = $derived(served.reduce((n, s) => n + s.tip, 0))
  const toggle = (i: number) => (order = order.includes(i) ? order.filter((k) => k !== i) : [...order, i])
</script>

{#snippet hint()}
  <p class="help">{#each crew.filter((id) => BAR_HELP[id]) as id (id)}<span title={HEROES[id].name}><img src={art(id)} alt={HEROES[id].name} height="20" />{BAR_HELP[id]}</span>{/each}</p>
{/snippet}
{#snippet board()}
<div class="guests g-pieces">
  {#each p.guests as g, i (i)}
    {@const turn = order.indexOf(i)}
    {@const need = takes(p, crew, i, turn < 0 ? order.length : turn)}
    {@const late = turn < 0 && end + need > waits(p, crew, i)}
    <button class:on={turn >= 0} class:late class:lost={turn >= 0 && !served[turn].tip} onclick={() => toggle(i)}>
      <img src={art(g.art)} alt="" height="32" />
      <span class="name"><b>{g.name}</b><small>takes {#if turn === 0 && !need}<b class="now">no time</b>{:else}{pours(p, crew, i)}{/if}, waits {waits(p, crew, i)}</small>{#if g.friend !== undefined}<small class="friend">+{FRIEND} right after {p.guests[g.friend].name.toLowerCase()}</small>{/if}</span>
      <span class="tip">+{g.tip}<i>{turn >= 0 ? `no. ${turn + 1}` : late ? 'too late' : ''}</i></span>
    </button>
  {/each}
</div>
<div class="line g-time" style:--h={hours}>
  {#each Array(hours) as _, t (t)}<small style:left="{(t / hours) * 100}%">{t}</small>{/each}
  {#each served as s (s.guest)}
    <span class:lost={!s.tip} class:free={s.to === s.from && !!s.tip} style:left="{(s.from / hours) * 100}%" style:width="{(Math.max(0.35, s.to - s.from) / hours) * 100}%"><img src={art(p.guests[s.guest].art)} alt="" height="20" />{s.tip ? `+${s.tip}` : 'gone'}</span>
  {/each}
</div>
{/snippet}
{#snippet goals()}<Goals {p} value={sum} unit="tips" />{/snippet}
{#snippet action()}<button class="go" disabled={!order.length} onclick={() => store.solve([...order])}>Open the bar</button>{/snippet}
<Frame rule="Click the guests in the order you serve them. A drink takes its time, and whoever waits too long leaves." width={520} {hint} {board} {goals} {action} moves={order.join()} />

<style>
  .help { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px 20px; color: var(--life); }
  .help span { display: flex; align-items: center; gap: 5px; }
  .now { color: var(--life); }
  .guests { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
  .guests button { display: grid; grid-template-columns: 34px 1fr auto; align-items: center; gap: 6px; min-height: 56px; padding: 3px 7px; text-align: left; position: relative; }
  img { object-fit: contain; max-width: 34px; }
  .name { display: grid; line-height: 1.15; }
  .name small { font-size: 12px; color: var(--dim); }
  .name .friend { color: var(--gold); }
  .tip { display: grid; justify-items: end; line-height: 1.1; font-weight: bold; font-size: 17px; color: var(--gold); }
  .guests i { font-style: normal; font-size: 12px; font-weight: bold; color: var(--life); }
  .late { opacity: 0.55; }
  .late i { color: var(--hot); }
  .guests .lost { border-color: var(--hot) !important; box-shadow: 0 0 0 2px var(--hot); }
  .line { position: relative; height: 48px; margin-top: 8px; background: #120d22; border-radius: 6px; overflow: hidden; }
  .line small { position: absolute; bottom: 0; padding-left: 3px; border-left: 1px solid #3a2f5c; height: 100%; display: flex; align-items: end; font-size: 11px; color: var(--dim); }
  .line span { position: absolute; top: 3px; height: 28px; display: flex; align-items: center; justify-content: center; gap: 3px; background: #2f6b4a; border-radius: 5px; font-size: 13px; font-weight: bold; overflow: hidden; white-space: nowrap; }
  .line .lost { background: #7a3126; }
  .line .free { z-index: 1; width: auto !important; padding: 0 3px; background: #7a5c1f; }
</style>
