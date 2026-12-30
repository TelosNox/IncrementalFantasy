<script lang="ts">
  // The Battle Square. On top the programme of the evening with all weak spots, below it who goes in when.
  import { onDestroy } from 'svelte'
  import Backdrop from '../../grid/Backdrop.svelte'
  import { KIND_INFO } from '../../journey/content'
  import { art } from '../../journey/draw'
  import Icon from '../../journey/Icon.svelte'
  import Frame from '../../squelch/Frame.svelte'
  import { NAMES, RULE } from '../boards'
  import Goals from '../../squelch/Goals.svelte'
  import type { Hours } from '../../squelch/puzzles'
  import type { HeroId } from '../puzzles'
  import { SYMBOLS, applause, canStrike, emptyPlan, evening, strike, toggle, type Plan, type Square } from '../square'
  import { arena } from '../stages'

  let { p, crew, most, done, hours }: { p: Square; crew: HeroId[]; most: number; done: (value: number) => void; hours?: Hours[] } = $props()
  /** Somebody has opened another board in the meantime. */
  let gone = false
  onDestroy(() => (gone = true))
  const [W, H, HEAD, LEFT, GAP] = [760, 404, 150, 158, 6]
  /** The column between two fights, where the break is. */
  const BREAK = $derived(p.gap === undefined ? 0 : 30)
  const wide = $derived((W - LEFT - BREAK) / p.foes.length)
  const high = $derived((H - HEAD) / Math.max(4, crew.length))
  const x = (i: number) => LEFT + i * wide + (p.gap !== undefined && i >= p.gap ? BREAK : 0)
  // svelte-ignore state_referenced_locally
  let past = $state.raw<Plan[]>([emptyPlan(p)])
  const plan = $derived(past.at(-1)!)
  const fights = $derived(evening(p, plan))
  const total = $derived(applause(fights))
  /** The fight that is on right now, once the bell has rung. */
  let on = $state<number | null>(null)

  function change(next: Plan) {
    if (on === null && next !== plan) past = [...past, next]
  }
  function back() {
    if (on === null && past.length > 1) past = past.slice(0, -1)
  }
  async function bell() {
    const wait = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 900
    for (let i = 0; i < fights.length; i++) {
      if (!plan.teams[i].length) continue
      on = i
      await new Promise((r) => setTimeout(r, wait))
      if (gone) return
    }
    done(total)
  }
  let field: HTMLElement
</script>

<svelte:window onkeydown={(e) => e.key === 'Backspace' && field.offsetParent && back()} />
{#snippet hint()}<p>{p.gap !== undefined && !plan.struck ? 'In the break you may strike out one weak spot. Click it.' : ''}</p>{/snippet}
{#snippet board()}
<div class="square" class:runs={on !== null} bind:this={field} style:height="{H}px" style:--wide="{wide - GAP}px" style:--high="{high - GAP}px">
  <Backdrop width={W} height={H} paint={() => arena(W, W / 2, 108)} />
  {#each fights as f, i (i)}
    {@const foe = p.foes[i]}
    {@const over = on !== null && i <= on && plan.teams[i].length > 0}
    <div class="foe g-time" class:won={f.won} class:down={over && f.won} class:now={i === on} style:left="{x(i)}px">
      <span class="body"><img src={art(foe.art)} alt={foe.name} title={foe.name} /></span>
      <b class="loot" title="Applause">+{foe.loot}</b>
      {#if f.won && !over}<b class="dizzy" aria-hidden="true">✦ ✧ ✦</b>{/if}
      {#if i === on}
        <span class="team">{#each plan.teams[i].filter((id) => !f.tired.includes(id)) as id, n (id)}<img src={art(id)} alt="" style:--n={n} />{/each}</span>
        <b class="pow" class:miss={!f.won}>{f.won ? `+${f.applause}` : 'Ha!'}</b>
      {/if}
      <span class="spots">
        {#each f.spots as s, k (k)}
          {@const label = `${KIND_INFO[s.kind].name}${s.struck ? ', struck out' : s.hit ? ', hit' : ''}`}
          {#if canStrike(p, i)}<button class="spot g-plan" class:hit={s.hit} class:struck={s.struck} disabled={on !== null} aria-pressed={s.struck} title="{label}. Click to strike it out." aria-label="{foe.name}: {label}" onclick={() => change(strike(p, plan, [i, k]))}><Icon name={s.kind} size={18} color={s.hit ? '#10251a' : undefined} /></button>
          {:else}<i class="spot" class:hit={s.hit} title={label}><Icon name={s.kind} size={18} color={s.hit ? '#10251a' : undefined} /></i>{/if}
        {/each}
      </span>
    </div>
  {/each}
  {#each crew as id, row (id)}
    <div class="line" style:top="{HEAD + row * high}px"><img src={art(id)} alt="" /><b>{NAMES[id]}</b><span>{#each SYMBOLS[id] as k (k)}<Icon name={k} size={17} title={KIND_INFO[k].name} />{/each}</span></div>
    {#each fights as f, i (i)}
      {@const inside = plan.teams[i].includes(id)}
      {@const tired = f.tired.includes(id)}
      <button class="cell g-pieces" class:inside class:tired class:now={i === on} style:left="{x(i)}px" style:top="{HEAD + row * high}px" disabled={on !== null || (tired && !inside)} aria-pressed={inside} onclick={() => change(toggle(p, plan, i, id))}
        aria-label="{NAMES[id]} against {p.foes[i].name}: {tired ? 'sits out' : inside ? 'goes in' : 'not in'}">
        {#if inside}<img src={art(id)} alt="" />{/if}{#if tired}<small>sits out</small>{/if}
      </button>
    {/each}
  {/each}
  {#if p.gap !== undefined}<div class="break" style:left="{x(p.gap) - BREAK - GAP / 2}px" style:width="{BREAK}px"><b>Break</b></div>{/if}
</div>
{/snippet}
{#snippet goals()}<Goals {p} value={total} unit="applause" {most} {hours} />{/snippet}
{#snippet action()}<button class="go" disabled={!total || on !== null} onclick={bell}>Ring the bell</button>{/snippet}
<Frame rule={RULE.square} width={W} {hint} {board} {goals} {action} back={{ go: back, off: on !== null || past.length < 2 }} moves={past.length} reached={total > 0} />

<style>
  .square { position: relative; }
  .foe { position: absolute; top: 0; width: var(--wide); height: 144px; border-radius: 7px; }
  .body { position: absolute; inset: 4px 0 auto; display: grid; place-items: end center; height: 98px; }
  .body img { width: 96px; height: 94px; object-fit: contain; object-position: bottom; filter: drop-shadow(0 5px 2px #0008); transition: transform 0.25s, filter 0.25s; }
  .won .body img { transform: rotate(7deg); }
  .now .body img { animation: hurt 0.3s 0.25s 2; }
  @keyframes hurt { 30% { translate: 7px 0; filter: brightness(2.2); } 60% { translate: -5px 0; } }
  .down .body img { transform: rotate(84deg) translate(14px, 0); filter: brightness(0.5); transition-delay: 0.6s; }
  .loot { position: absolute; top: 3px; right: 2px; padding: 0 7px; font-size: 16px; line-height: 24px; background: #160d26e6; border: 1px solid #56438a; border-radius: 6px; color: var(--gold); }
  .won .loot { border-color: var(--life); color: var(--life); }
  .dizzy { position: absolute; top: 0; left: 6px; font-size: 15px; color: var(--gold); text-shadow: 0 0 4px #000; }
  .spots { position: absolute; inset: auto 0 2px; display: flex; justify-content: center; gap: 4px; }
  .spot { position: relative; display: grid; place-items: center; box-sizing: border-box; width: 33px; height: 33px; padding: 0; background: #160d26; border: 2px dashed #8a74c9; border-radius: 50%; }
  .spot.hit { background: var(--life); border: 2px solid #d8ffe5; }
  .struck { opacity: 0.75; border-style: solid; border-color: #56438a; }
  .struck::after { content: ''; position: absolute; left: -3px; right: -3px; top: 50%; height: 4px; margin-top: -2px; background: #ff8a73; border-radius: 2px; transform: rotate(-38deg); }
  button.spot:not(:disabled):hover { border-color: #ff8a73; }
  .team { position: absolute; inset: auto 0 38px; display: flex; justify-content: center; }
  .team img { width: 38px; height: 40px; object-fit: contain; margin: 0 -3px; animation: jump 0.45s calc(var(--n) * 0.08s) both; }
  @keyframes jump { 0% { translate: 0 60px; opacity: 0; } 60% { translate: 0 -26px; opacity: 1; } 100% { translate: 0 0; } }
  .pow { position: absolute; inset: 20px 0 auto; text-align: center; font-size: 28px; color: var(--gold); text-shadow: 0 2px 3px #000, 0 0 7px #000; animation: pow 0.45s 0.45s both; }
  .miss { color: #ff8a73; }
  @keyframes pow { 0% { scale: 0.4; opacity: 0; } 60% { scale: 1.25; opacity: 1; } 100% { scale: 1; } }
  .line { position: absolute; left: 0; width: 152px; height: var(--high); display: grid; grid-template-columns: 34px 1fr auto; align-items: center; gap: 5px; padding: 0 6px 0 3px; background: #160d26ee; border-radius: 7px; line-height: 1.1; }
  .line img { justify-self: center; max-width: 34px; max-height: calc(var(--high) - 4px); object-fit: contain; }
  .line b { font-size: 14px; }
  .line span { display: flex; gap: 5px; }
  .cell { position: absolute; width: var(--wide); height: var(--high); display: flex; align-items: center; justify-content: center; gap: 6px; padding: 0; background: #2a1c47d9; border: 2px solid #56438a; border-radius: 7px; }
  .cell small { font-size: 13px; color: #8f82b0; }
  .cell img { max-width: 38px; max-height: calc(var(--high) - 6px); object-fit: contain; }
  .cell:disabled { opacity: 1; }
  .cell:not(:disabled):hover { border-color: var(--life); }
  .cell.tired { background: #160d26b0; border-color: #3b2d60; }
  .inside { background: #5a4422; border-color: var(--gold); }
  /* Sent in, and then into the fight before as well. */
  .inside.tired { background: #241a3d; border-color: #ff8a73; }
  .inside.tired img { filter: brightness(0.5); }
  .inside.tired small { color: #ff8a73; font-weight: bold; }
  .runs .foe, .runs .cell { opacity: 0.45; transition: opacity 0.2s; }
  .runs .now, .runs .down { opacity: 1; }
  .break { position: absolute; top: 0; height: 100%; display: grid; place-items: center; box-sizing: border-box; background: #160d26d9; border: 2px dashed #8a74c9; border-width: 0 2px; }
  .break b { writing-mode: vertical-rl; rotate: 180deg; font-size: 14.5px; letter-spacing: 0.08em; color: #cbbfe6; }
  @media (prefers-reduced-motion: reduce) { .team img, .pow, .now .body img { animation: none; } .body img { transition: none; } }
</style>
