<script lang="ts">
  import { onMount } from 'svelte'
  import Decision from './Decision.svelte'
  import * as E from './engine'
  import Footer from './Footer.svelte'
  import { times } from './format'
  import Planner from './Planner.svelte'
  import Reunion from './Reunion.svelte'
  import Stage from './Stage.svelte'
  import Stations from './Stations.svelte'
  import { store } from './store.svelte'
  import Track from './Track.svelte'
  import Workshop from './Workshop.svelte'

  const g = $derived(store.g)
  onMount(() => store.start())
</script>

<div class="page">
  <main>
    <Stage />
    <Decision />
    <!-- One thing after the other: the map after the first Meteor, the group after the second. -->
    {#if g.runs > 0 && g.scene !== 'reunion'}
      <Track />
      <Planner />
    {/if}
  </main>
  <aside>
    <header>
      <h1>Here comes the Meteor. Again.</h1>
      <span>Journey {g.runs + 1}</span>
      {#if g.reunions}<span title="As good as {Math.round(Math.log(E.dejavuFactor(g)) / Math.log(E.BASE))} more levels against every obstacle, for good">Déjà vu {g.dejavu}</span>{/if}
      {#if g.rescues}<span>Saved her {g.rescues}×</span>{/if}
    </header>
    {#if g.top > 0}
      <Stations />
      <Workshop />
    {/if}
    {#if g.runs > 1}<Reunion />{/if}
    <!-- On this side, because the other one is full at a new fork. -->
    <Footer />
  </aside>
</div>

<style>
  .page { max-width: 1680px; margin: 0 auto; padding: 8px; display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(400px, 1fr); gap: 8px 12px; align-items: start; }
  aside { display: grid; gap: 8px; }
  header { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 14px; }
  h1 { font-size: 17px; flex: 1; white-space: nowrap; }
  header span { color: var(--gold); font-weight: bold; }
  @media (max-width: 1450px) { h1 { display: none; } header { justify-content: end; } }
  @media (max-width: 960px) { .page { grid-template-columns: minmax(0, 1fr); } }
</style>
