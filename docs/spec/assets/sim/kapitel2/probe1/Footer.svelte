<script lang="ts">
  // Two buttons for the player's opinion, in German, in their own corner: nothing covers the game.
  import type { BoardId, Crew } from './boards'
  import { REASONS, diary, type Note } from './notes.svelte'

  let { id, crew }: { id: BoardId; crew: Crew } = $props()
  let note = $state<Note | null>(null)
  let said = $state('')
  /** The notes as text, if the browser does not let us copy them. */
  let byHand = $state('')

  function flash(text: string) {
    said = text
    setTimeout(() => (said = ''), 2200)
  }
  function good() {
    diary.add('gut', id, crew)
    note = null
    flash('Danke!')
  }
  async function copy() {
    const text = diary.report()
    try {
      await navigator.clipboard.writeText(text)
      flash('Kopiert, einfach im Chat einfügen.')
    } catch {
      byHand = text
    }
  }
</script>

<footer class="panel">
  <button class="good" onclick={good}>gut</button>
  <button class="bad" onclick={() => (note = diary.add('nervt', id, crew))}>nervt</button>
  {#if note}
    <span class="reasons">
      {#each REASONS as r (r)}<button class:on={note.reason === r} onclick={() => { note!.reason = r; diary.update(note!.id, { reason: r }) }}>{r}</button>{/each}
      <input placeholder="Was genau? (freiwillig)" value={note.text} oninput={(e) => diary.update(note!.id, { text: e.currentTarget.value })} onkeydown={(e) => e.key === 'Enter' && (note = null)} />
      <button class="go" onclick={() => ((note = null), flash('Notiert.'))}>Fertig</button>
    </span>
  {:else if byHand}
    <span class="reasons">
      <textarea readonly rows="4" value={byHand} {@attach (el) => { el.focus(); el.select() }}></textarea>
      <span>Strg+C kopiert alles.</span>
      <button class="go" onclick={() => (byHand = '')}>Fertig</button>
    </span>
  {:else}
    <span class="grow">{said || (diary.notes.length ? `${diary.notes.length} notiert` : '')}</span>
    <button onclick={copy}>Notizen kopieren</button>
  {/if}
</footer>

<style>
  footer { display: flex; align-items: center; gap: 8px; padding: 5px 10px; }
  .good { background: #2f6b4a; border-color: #5cc98c; font-weight: bold; min-width: 62px; }
  .bad { background: #8a3524; border-color: #ff6f55; font-weight: bold; min-width: 62px; }
  .grow { flex: 1; color: var(--dim); }
  .reasons { flex: 1; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  textarea { resize: none; }
  input, textarea { flex: 1; min-width: 150px; font: inherit; color: inherit; background: #120d22; border: 2px solid var(--line); border-radius: 7px; padding: 5px 9px; }
</style>
