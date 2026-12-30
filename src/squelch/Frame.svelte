<script lang="ts">
  // The same for every game, always in the same place: on top what it is about, then the board, below it what it brings.
  import { getContext, untrack, type Snippet } from 'svelte'
  import Guide from '../grid/Guide.svelte'
  import type { GuideStep } from '../grid/guide'

  let { rule, hint, width, board, goals, action, back, moves, reached = false }: {
    rule: string
    /** What there is to know right now. */
    hint?: Snippet
    /** How wide the board is drawn. Then it grows until the room is used up. */
    width: number
    board: Snippet
    goals: Snippet
    /** The one button that ends the game, if there is one. */
    action?: Snippet
    /** Takes back one step. */
    back?: { go: () => void; off: boolean; wants?: boolean }
    /** Another one after every move. The explanation goes on with it. */
    moves: string | number
    /** What the explanation asks for is there. */
    reached?: boolean
  } = $props()
  /** Explains the game the first time. Not everybody who shows a game does that. */
  const tutor = getContext<{ step: GuideStep | null; count: string; next: () => void; again: () => void } | undefined>('tutor')
  const step = $derived(tutor?.step)
  // svelte-ignore state_referenced_locally
  let was = moves
  $effect(() => {
    if (moves === was) return
    was = moves
    untrack(() => step?.on === 'move' && tutor!.next())
  })
  $effect(() => {
    if (step?.on === 'goal' && reached) untrack(() => tutor!.next())
  })
  const [MOST, EDGE, ICON] = [2.6, 12, 40]
  let [wide, high, now] = $state([0, 0, 0])
  /** The tallest it has been, so that it never changes its size back and forth while somebody plays. */
  let tall = $state(0)
  $effect(() => {
    if (now > tall) tall = now
  })
  const zoom = $derived(wide && tall ? Math.min((wide - 2 * EDGE) / (width + (back ? 2 * ICON : 0)), (high - 2 * EDGE) / tall, MOST) : 1)
  /** Nobody on the board glides to their place just because it has found its size. */
  let settled = $state(false)
  $effect(() => {
    if (!tall || settled) return
    const id = setTimeout(() => (settled = true), 80)
    return () => clearTimeout(id)
  })
</script>

<div class="rule">{#if step}<Guide text={step.text} count={tutor!.count} next={tutor!.next} does={!!step.on} />{:else}<p>{rule}{#if tutor}<button class="why" title="How does this work?" onclick={tutor.again}>?</button>{/if}</p>{/if}</div>
<div class="hint">{@render hint?.()}</div>
<div class="table" data-glow={step?.show} bind:clientWidth={wide} bind:clientHeight={high}>
  <div class="field" class:settled style:width="{width}px" style:zoom bind:offsetHeight={now}>
    {@render board()}
    {#if back}
      <button class="back" class:wants={back.wants} disabled={back.off} onclick={back.go} title="One step back (Backspace)" aria-label="One step back">
        <svg viewBox="0 0 16 16" width="17" height="17" fill="currentColor"><path d="M6 1.500L1 6l5 4.500V7.300h4a2.350 2.350 0 0 1 0 4.700H5v2.400h5a4.750 4.750 0 0 0 0-9.500H6z" /></svg>
      </button>
    {/if}
  </div>
</div>
<div class="result" data-glow={step?.show}>{@render goals()}{#if action}<div class="action">{@render action()}</div>{/if}</div>

<style>
  /* As high with an explanation as without one. */
  .rule { display: grid; place-content: center; min-height: 42px; font-size: 16px; text-align: center; }
  .why { margin-left: 9px; padding: 0 8px; min-height: 24px; font-weight: bold; color: var(--life); }
  /* Always there, so that the board stays where it is when somebody has something to say. */
  .hint { display: grid; place-content: center; min-height: 36px; font-size: 15px; line-height: 1.25; text-align: center; color: var(--gold); }
  .table { flex: 1; min-height: 0; margin: 0 calc(-1 * var(--pad, 0px)); display: grid; place-content: center; overflow: hidden; background: #1c1333; }
  .field { position: relative; }
  .field:not(.settled) :global(*) { transition: none !important; }
  .back { position: absolute; left: calc(100% + 6px); top: 0; display: grid; place-items: center; width: 32px; height: 32px; padding: 0; }
  .result { display: grid; grid-template-columns: 1fr repeat(3, 126px) 1fr; align-items: center; gap: 8px; min-height: 58px; }
  .action { justify-self: start; margin-left: 14px; }
  .action > :global(button) { min-width: 170px; min-height: 48px; padding: 5px 22px; font-size: 18px; }
  @container stage (max-width: 820px) { .rule { font-size: 14.5px; } }
  @container stage (max-width: 740px) {
    .result { grid-template-columns: 1.2fr 1fr 1fr 1fr; }
    .action { grid-column: 1 / -1; justify-self: stretch; margin: 0; display: grid; }
  }
</style>
