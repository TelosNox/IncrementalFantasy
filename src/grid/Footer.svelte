<script lang="ts">
  // Starting over. It asks inside this row, nothing covers the game.
  import * as E from './engine'
  import { store } from './store.svelte'

  let sure = $state(false)
  function restart(g: E.Game) {
    sure = false
    store.restart(g)
  }
</script>

<footer class="panel">
  {#if sure}
    <span>Everything in {store.chapter.name} will be gone. Start again:</span>
    <button class="bad" onclick={() => restart(E.newGame(store.g.chapter))}>{{ 1: 'At the train', 2: 'At the back door', 3: 'On the ship' }[store.g.chapter]}</button>
    {#if import.meta.env.DEV && store.g.chapter === 1}<button class="bad" onclick={() => restart(E.atReunion())}>At the class reunion</button>{/if}
    <button onclick={() => (sure = false)}>Never mind</button>
  {:else}
    <button class="over" onclick={() => (sure = true)}>Start over</button>
  {/if}
</footer>

<style>
  footer { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; padding: 3px 10px; }
  span { flex: 1 0 100%; color: var(--dim); }
  .bad { background: #8a3524; border-color: #ff6f55; font-weight: bold; }
  .over { margin-left: auto; }
</style>
