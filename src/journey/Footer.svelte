<script lang="ts">
  // Two buttons for the player's opinion, in German, plus tempo and saves. Everything opens inside this row, nothing covers the game.
  import { STATIONS } from './content'
  import * as E from './engine'
  import { REASONS, notes, type Note } from './notes.svelte'
  import saves from './saves.json'
  import { store } from './store.svelte'

  let note = $state<Note | null>(null)
  let menu = $state(false)
  let sure = $state<string | null>(null)
  let copied = $state('')
  /** The notes as text, if the browser does not let us copy them. */
  let byHand = $state('')

  function scene() {
    const g = store.g
    return {
      place: E.placeName(g.run.i), run: g.runs + 1, station: STATIONS[store.open].name, clock: g.clock, tempo: g.tempo === 'fast' ? 'schnell' : 'echt',
      waiting: g.scene ? `Szene ${g.scene}` : g.run.phase === 'choose' ? `Entscheidung ${E.currentStep(g)?.type === 'boss' ? 'Boss' : 'Weg'}` : 'unterwegs',
    }
  }
  function good() {
    notes.add('gut', scene())
    note = null
    flash('Danke!')
  }
  function bad() {
    menu = false
    note = notes.add('nervt', scene())
  }
  function flash(text: string) {
    copied = text
    setTimeout(() => (copied = ''), 2200)
  }
  async function copy() {
    const text = notes.report(new Date().toLocaleString('de-DE'))
    try {
      await navigator.clipboard.writeText(text)
      flash('Kopiert, einfach im Chat einfügen.')
    } catch {
      byHand = text
    }
  }
  /** The test player has played these evenings, see tests/journey.test.ts. */
  const enter = (evenings: number) => store.put((evenings && E.deserialize(JSON.stringify(saves[evenings - 1]))) || E.newGame(1, 'real'))
  const ENTRIES: [string, () => void][] = [
    ['Fast: start over', () => store.restart('fast')],
    ['Real: from the train', () => enter(0)],
    ['Real: after evening 1', () => enter(1)],
    ['Real: after evening 2', () => enter(2)],
    ['Real: after evening 3', () => enter(3)],
  ]
</script>

<footer class="panel">
  <button class="good" onclick={good}>gut</button>
  <button class="bad" onclick={bad}>nervt</button>
  {#if note}
    <span class="reasons">
      {#each REASONS as r (r)}<button class:on={note.reason === r} onclick={() => { note!.reason = r; notes.update(note!.id, { reason: r }) }}>{r}</button>{/each}
      <input placeholder="Was genau? (freiwillig)" value={note.text} oninput={(e) => notes.update(note!.id, { text: e.currentTarget.value })} onkeydown={(e) => e.key === 'Enter' && (note = null)} />
      <button class="go" onclick={() => ((note = null), flash('Notiert.'))}>Fertig</button>
    </span>
  {:else if byHand}
    <span class="reasons">
      <textarea readonly rows="4" value={byHand} {@attach (el) => { el.focus(); el.select() }}></textarea>
      <span>Strg+C kopiert alles.</span>
      <button class="go" onclick={() => (byHand = '')}>Fertig</button>
    </span>
  {:else if menu}
    <span class="reasons">
        {#if store.g.tempo === 'real'}<button onclick={() => (store.switchTempo('fast'), (menu = false))}>Back to the fast game</button>{:else}<button onclick={() => (store.switchTempo('real'), (menu = false))}>Go on in the real tempo</button>{/if}
        {#each ENTRIES as [name, run] (name)}
          <button class:bad={sure === name} onclick={() => (sure === name ? ((sure = null), (menu = false), run()) : (sure = name))}>{sure === name ? 'Overwrites that game. Sure?' : name}</button>
        {/each}
      <button onclick={() => ((menu = false), (sure = null))}>Close</button>
    </span>
  {:else}
    <span class="grow">{copied || (notes.list.length ? `${notes.list.length} notiert` : '')}</span>
    <button onclick={copy}>Notizen kopieren</button>
    <button onclick={() => (menu = true)}>{store.g.tempo === 'fast' ? 'Fast tempo' : 'Real tempo'} ▸</button>
  {/if}
</footer>

<style>
  footer { display: flex; align-items: center; gap: 8px; padding: 3px 10px; }
  .good { background: #2f6b4a; border-color: #5cc98c; font-weight: bold; min-width: 70px; }
  .bad { background: #8a3524; border-color: #ff6f55; font-weight: bold; min-width: 70px; }
  .grow { flex: 1; color: var(--dim); }
  .reasons { flex: 1; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  textarea { resize: none; }
  input, textarea { flex: 1; min-width: 150px; font: inherit; color: inherit; background: #120d22; border: 2px solid var(--line); border-radius: 7px; padding: 5px 9px; }
</style>
