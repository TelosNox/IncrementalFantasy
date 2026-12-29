<script lang="ts">
  // Two buttons for the player's opinion, in German, plus starting over. Everything opens inside this row, nothing covers the game.
  import * as E from './engine'
  import { node } from './content'
  import { REASONS, notes, type Note } from './notes.svelte'
  import { store } from './store.svelte'

  let note = $state<Note | null>(null)
  let sure = $state(false)
  let copied = $state('')
  /** The notes as text, if the browser does not let us copy them. */
  let byHand = $state('')

  function scene() {
    const { run, runs, clock, scene } = store.g
    return { place: `Kapitel ${store.g.chapter}, ${node(run.to ?? run.at).name}`, run: runs + 1, clock, waiting: scene ? `Szene ${scene}` : { choose: 'Entscheidung Weg', play: 'Rätsel', walk: 'unterwegs', work: 'unterwegs', show: 'Ergebnis', fall: 'Meteor' }[run.phase] }
  }
  function good() {
    notes.add('gut', scene())
    note = null
    flash('Danke!')
  }
  function bad() {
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
      flash('Kopiert. Jetzt in eine Nachricht einfügen.')
    } catch {
      byHand = text
    }
  }
  function restart(g: E.Game) {
    sure = false
    store.restart(g)
  }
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
  {:else if sure}
    <span class="reasons"><span class="grow">Everything in {store.chapter.name} will be gone. Start again:</span>
      <button class="bad" onclick={() => restart(E.newGame(store.g.chapter))}>{store.g.chapter === 1 ? 'At the train' : 'At the back door'}</button>
      {#if import.meta.env.DEV && store.g.chapter === 1}<button class="bad" onclick={() => restart(E.atReunion())}>At the class reunion</button>{/if}
      <button onclick={() => (sure = false)}>Never mind</button></span>
  {:else}
    <span class="grow">{copied || (notes.list.length ? `${notes.list.length} notiert` : '')}</span>
    <button onclick={copy}>Notizen kopieren</button>
    <button onclick={() => (sure = true)}>Start over</button>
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
