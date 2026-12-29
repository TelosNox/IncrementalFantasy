<script lang="ts">
  // Everything there is to find, always in the same order: what helps right now, what stays, and what is still out there.
  import { KIND_INFO, PLACES, item } from './content'
  import { art } from './draw'
  import { span } from './format'
  import Icon from './Icon.svelte'
  import { store, type Thing } from './store.svelte'

  const WORD: Record<Thing['state'], string> = { kept: 'for good', here: 'active', ahead: 'ahead', there: 'detour', ready: 'ready!', quest: 'too hard', hidden: '?' }
  function about(t: Thing): string {
    if (t.state === 'hidden') return 'Something nobody has found yet'
    const it = item(t.id)
    const does = `${it.name}: ${KIND_INFO[it.kind].name} ÷${it.cut}`
    const at = PLACES[t.place].name
    if (t.state === 'kept') return `${does}\nYours for good.`
    if (t.state === 'here') return `${does}\nActive until the Meteor falls.`
    if (t.state === 'ahead') return `${does}\nThe next journey picks it up in ${at}.`
    if (t.state === 'there') return `${does}\nLies in ${at}, on the detour. Helps until the Meteor falls.`
    const { need, left } = t.quest!
    return `${does}, for good.\nThe prize of the side quest in ${at}. ${t.state === 'ready' ? 'You can do it now.' : `It takes ${span(need / store.push.budget)}, you have ${span(left / store.push.budget)} there.`}`
  }
</script>

<div class="finds">
  <small>finds</small>
  {#each store.things as t (t.id)}
    <button class={t.state} disabled={t.state === 'hidden'} title={about(t)} onclick={() => store.lookAt(t.place)}>
      {#if t.state === 'hidden'}<i>?</i>{:else}<span><img src={art(item(t.id).art)} alt={item(t.id).name} /><Icon name={item(t.id).kind} size={12} />÷{item(t.id).cut}</span><small>{WORD[t.state]}</small>{/if}
    </button>
  {/each}
</div>

<style>
  .finds { display: flex; align-items: center; gap: 4px; margin-left: auto; }
  button { width: 57px; height: 51px; padding: 1px 0; display: grid; align-content: center; justify-items: center; gap: 2px; border-radius: 6px; background: #1a1230; font-size: 13px; font-weight: bold; }
  span { display: flex; align-items: center; gap: 1px; }
  img { height: 24px; max-width: 26px; object-fit: contain; filter: drop-shadow(0 0 1px #fff); }
  small { font-size: 12px; line-height: 1.1; font-weight: normal; color: var(--dim); }
  i { font-style: normal; color: #6d5d94; }
  .kept { background: #5a4310; border-color: var(--gold); }
  .kept small { color: var(--gold); }
  .here { background: #2f6b4a; border-color: var(--life); }
  .here small, .ready small { color: var(--life); }
  .ready { border-color: var(--life); }
  .there img, .quest img, .ahead img { opacity: 0.45; }
  .there, .quest { color: var(--dim); }
</style>
