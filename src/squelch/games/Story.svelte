<script lang="ts">
  import { onDestroy } from 'svelte'
  import { art } from '../../journey/draw'
  import { HABITS, RULE } from '../boards'
  import Frame from '../Frame.svelte'
  import Goals from '../Goals.svelte'
  import { storyValue, told, type HeroId, type Hours, type Story } from '../puzzles'

  let { p, crew, most, done, hours }: { p: Story; crew: HeroId[]; most: number; done: (value: number) => void; hours?: Hours[] } = $props()
  /** Somebody has opened another board in the meantime. */
  let gone = false
  onDestroy(() => (gone = true))
  const LARGEST = 12
  // svelte-ignore state_referenced_locally
  let brags = $state(p.lines.map(() => false))
  let over = $state<number | null>(null)
  /** How far Claude has come with it. */
  let telling = $state(-1)
  const has = (id: HeroId) => crew.includes(id)
  const habits = $derived(crew.filter((id) => HABITS[id] && (id !== 'herring' || p.barks !== undefined)))
  const now = $derived(told(p, crew, brags))
  const value = $derived(storyValue(p, crew, brags))
  const flip = (i: number) => brags.map((b, k) => (k === i ? !b : b))
  const soFar = $derived(now.slice(0, telling + 1).reduce((n, l) => n + l.got, 0))

  async function tell() {
    over = null
    for (let i = 0; i < p.lines.length; i++) {
      telling = i
      await new Promise((r) => setTimeout(r, brags[i] ? 420 : 200))
    }
    await new Promise((r) => setTimeout(r, 500))
    if (!gone) done(value)
  }
</script>

{#snippet board()}
<div class="told" class:alone={!habits.length}>
<div class="story g-pieces">
  {#each p.lines as line, i (i)}
    {@const yawn = brags[i] && !now[i].got}
    {#if has('herring') && p.barks === i}<div class="noise"><img src={art('herring')} alt="" height="20" />Red Herring barks at nothing. Everybody forgets.</div>{/if}
    <button class:brag={brags[i]} class:yawn class:small={!brags[i] && line.size <= now[i].bar} class:spoken={telling >= i} class:wait={telling >= 0 && telling < i} style:--part="{(line.size / LARGEST) * 100}%"
      disabled={telling >= 0} aria-pressed={brags[i]} onclick={() => (brags = flip(i))} onpointerenter={() => (over = i)} onpointerleave={() => (over = null)}>
      <i>{i + 1}</i><span class:try={over === i && !brags[i]}>{brags[i] || over === i ? line.brag : line.plain}</span>
      {#if now[i].asleep}<u title="Barrel is asleep. Everybody forgets the last exaggeration"><img src={art('barrel')} alt="" height="22" />Zzz</u>{/if}{#if yawn}<em>yawn</em>{/if}<b>{line.size}{#if has('wifi') && p.twice === i}<img src={art('wifi')} alt="Wi-Fi sells it twice" height="18" />×2{/if}</b>
    </button>
  {/each}
</div>
{#if habits.length}<div class="habits">{#each habits as id (id)}<p><img src={art(id)} alt="" height="20" />{HABITS[id]}</p>{/each}</div>{/if}
</div>
{/snippet}
{#snippet goals()}<Goals {p} value={telling >= 0 ? soFar : value} unit="applause" {most} {hours} />{/snippet}
{#snippet action()}<button class="go" disabled={telling >= 0 || !value} onclick={tell}>Tell it</button>{/snippet}
<Frame rule={RULE.story} width={habits.length ? 730 : 520} {board} {goals} {action} moves={brags.join()} />

<style>
  .told { display: grid; grid-template-columns: 1fr 210px; align-items: center; gap: 18px; }
  .alone { grid-template-columns: 1fr; }
  .story { display: grid; gap: 4px; }
  .story button { position: relative; display: flex; align-items: center; gap: 8px; min-height: 35px; padding: 2px 10px; text-align: left; overflow: hidden; opacity: 1; font-size: 15.5px; }
  /* The bar behind the words shows how big it would be. */
  .story button::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: var(--part); background: #ffffff12; }
  .story button > * { position: relative; }
  .story span { flex: 1; color: #d5c9ee; }
  /* What he would say instead. */
  .story .try { color: #ffe2a8; font-style: italic; }
  .story b { min-width: 24px; text-align: right; font-size: 18px; color: #b9a9dd; font-variant-numeric: tabular-nums; }
  .story .brag { border-color: var(--gold); background: #3a2d1c; }
  .story .brag::before { background: #ffd15c3d; }
  .story .brag span { color: #fff; font-weight: bold; }
  .story .brag b { color: var(--gold); }
  /* Too small by now: they would yawn. */
  .story .small span, .story .small b { opacity: 0.45; }
  .story i { width: 17px; font-style: normal; font-size: 13px; text-align: right; color: #8f80b8; }
  .story u { display: flex; align-items: center; gap: 3px; text-decoration: none; font-weight: bold; font-size: 14px; color: #a8ffc5; }
  .story b img { margin: 0 2px -3px 7px; }
  .habits { display: grid; gap: 14px; font-size: 14px; line-height: 1.25; color: #a8ffc5; }
  .habits p { display: flex; align-items: center; gap: 7px; }
  .habits img { flex: none; width: 24px; object-fit: contain; }
  .story .yawn { border-color: #ff8a73; background: #3a1f2a; }
  .story .yawn::before { background: #ff6f5526; }
  .story .yawn b { color: #ff8a73; text-decoration: line-through; }
  .story em { font-style: normal; color: #ff8a73; font-weight: bold; }
  .story .wait { opacity: 0.45; }
  .noise { display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 22px; font-size: 14px; color: #a8ffc5; }
</style>
