<script lang="ts">
  import { FINAL, PLACES, SPEECH } from './content'
  import * as E from './engine'
  import { span } from './format'
  import Painting from './Painting.svelte'
  import { hoursNow, paintRoad } from './road'
  import { intro, loss, rescue, reunion } from './scenes'
  import { store } from './store.svelte'

  const VIEW = { left: -64, top: 8, width: 576, height: 240 }
  const g = $derived(store.g)
  const ways = $derived(g.run.ways)
  const left = $derived(hoursNow(g))
  const share = $derived(left / g.run.budget)
  const cost = $derived(Math.min(store.ghost, left) / g.run.budget)
  const spot = $derived(Math.floor(g.run.i / E.PER_PLACE))
  const name = $derived(spot >= PLACES.length ? FINAL.name : PLACES[spot].name)
  const guests = $derived(E.heroes(g))
  const quick = $derived(1 / E.haste(g))
  /** Everything stands still until you choose. That has to be said, or it looks broken. */
  const waits = $derived(!g.scene && g.run.phase === 'choose' ? (E.currentStep(g)?.type === 'boss' ? 'give an answer' : 'pick a route') : '')

  const speech = $derived.by(() => {
    if (g.scene) return null
    if (g.run.phase === 'fall' && g.runs < 4) return { who: 'Air is...', text: ['Hi. I have to tell you something. Air is—', 'Hi again. Air is—', 'Air i—', 'A—'][g.runs] }
    if (g.runs > 0 && g.runs < SPEECH.length && g.run.i === 0) return { who: 'Barrel', text: SPEECH[g.runs] }
    return null
  })

  function paint(t: number) {
    // The scene in progress wins over the road; its clock starts with the scene.
    const at = (performance.now() - store.sceneAt) / 1000
    if (g.scene === 'intro') intro(at)
    else if (g.scene === 'reunion') reunion(guests, guests.at(-1)!)(at)
    else if (g.scene === 'loss') loss(at)
    else if (g.scene === 'rescue') rescue(at)
    else paintRoad(t, g, ways, at)
  }
</script>

<div class="stage">
  <Painting {paint} view={VIEW} />
  {#if !g.scene || g.scene === 'meteor'}
    <div class="time" title="Time until the Meteor falls. It only moves while the group does.">
      <i class:hot={share < 0.25} style:width="{share * 100}%"></i>
      {#if cost}<i class="ghost" style:left="{(share - cost) * 100}%" style:width="{cost * 100}%"></i>{/if}
      {#if g.lost}<i class="mark" style:left="{g.goal * 100}%"></i>{/if}
      <span>Meteor in {span(share)}{waits && `, paused until you ${waits}`}{store.paused && !waits ? ', paused' : ''}</span>
    </div>
    <h2>{name} {#if waits}<small>❚❚ Your turn</small>{:else if g.rest > 0}<small title="The time you were away, played faster">▸▸ ×{E.REST_SPEED} for {Math.ceil(g.rest / (E.REST_SPEED - 1) / 60)} min, while you were away</small>{:else if quick > 1}<small title="Nothing new on the last journeys, so this one goes faster">▸▸ ×{quick.toFixed(1)}</small>{/if}</h2>
    <button class="pause" class:wants={store.paused} title="Nobody moves, and the Meteor waits. The stations stay open." onclick={() => (store.paused = !store.paused)}>{store.paused ? '▶ Go on' : '❚❚ Pause'}</button>
  {/if}
  {#if speech}<p class="speech" class:right={speech.who !== 'Barrel'}><b>{speech.who}</b>{speech.text}</p>{/if}
  <div class="bubbles">
    {#each g.scene ? [] : store.bubbles as b (b.id)}<span style:color={b.color} style:margin-top="{(b.id % 3) * 32}px">{b.text}</span>{/each}
  </div>
</div>

<style>
  .stage { position: relative; border-radius: 9px 9px 0 0; overflow: hidden; background: #0c0914; user-select: none; }
  .time { position: absolute; inset: 8px 8px auto; height: 22px; background: #0c0914d8; border-radius: 6px; overflow: hidden; }
  .time i { position: absolute; inset: 0 auto 0 0; background: linear-gradient(#a5f7c4, #4cc885); }
  .time i.hot { background: linear-gradient(#ffb08a, #f0553a); }
  .time i.ghost { background: repeating-linear-gradient(115deg, #ffd15c 0 6px, #b36a1c 6px 12px); }
  .time i.mark { width: 3px; background: #fff; }
  .time span { position: absolute; inset: 0; display: grid; place-items: center; font-weight: bold; font-size: 14px; color: #fff; text-shadow: 0 1px 3px #000, 0 0 3px #000, 0 0 3px #000; font-variant-numeric: tabular-nums; }
  h2 { position: absolute; left: 12px; top: 36px; font-size: 20px; color: #fff; text-shadow: 0 2px 0 #0c0914, 0 0 5px #0c0914; }
  .pause { position: absolute; right: 8px; top: 36px; padding: 3px 10px; font-size: 14px; }
  h2 small { margin-left: 6px; font-size: 15px; color: var(--gold); }
  .speech { position: absolute; left: 12px; bottom: 12px; max-width: 58%; background: var(--window); border: 2px solid #f4f4ff; border-radius: 8px; padding: 7px 12px; color: #fff; }
  .speech.right { left: auto; right: 12px; }
  .speech b { display: block; color: var(--gold); }
  .bubbles { position: absolute; inset: 34% 0 auto; display: grid; justify-items: center; pointer-events: none; }
  .bubbles span { grid-area: 1 / 1; font-size: 26px; font-weight: bold; text-shadow: 0 2px 0 #0c0914, 0 0 6px #0c0914, 0 0 6px #0c0914; animation: rise 1.6s ease-out forwards; font-variant-numeric: tabular-nums; }
  @keyframes rise { 0% { transform: translateY(24px) scale(0.6); opacity: 0; } 15% { transform: translateY(0) scale(1.12); opacity: 1; } 25% { transform: none; } 75% { opacity: 1; } 100% { transform: translateY(-46px); opacity: 0; } }
</style>
