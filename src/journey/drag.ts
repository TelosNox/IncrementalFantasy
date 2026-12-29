/** Lets a button be dragged onto any element with `data-drop`. A plain click stays a click. */
export function drag(node: HTMLElement, onDrop: (zone: string) => void): { update: (f: (zone: string) => void) => void; destroy: () => void } {
  let drop = onDrop
  let from: [number, number] | null = null
  let moved = false
  /** The page may be shown enlarged, the pointer never is. */
  const zoom = () => (node as HTMLElement & { currentCSSZoom?: number }).currentCSSZoom ?? 1

  const down = (e: PointerEvent) => {
    if (e.button || node.hasAttribute('disabled')) return
    from = [e.clientX, e.clientY]
    moved = false
    node.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent) => {
    if (!from) return
    const [dx, dy] = [e.clientX - from[0], e.clientY - from[1]]
    if (!moved && Math.hypot(dx, dy) < 6) return
    moved = true
    node.style.translate = `${dx / zoom()}px ${dy / zoom()}px`
    node.style.zIndex = '20'
  }
  const up = (e: PointerEvent) => {
    if (!from) return
    from = null
    node.style.translate = node.style.zIndex = ''
    if (!moved) return
    node.style.pointerEvents = 'none'
    const zone = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-drop]')
    node.style.pointerEvents = ''
    if (zone) drop(zone.dataset.drop!)
  }
  // The browser sends a click after every drag; that one must not count.
  const click = (e: MouseEvent) => {
    if (!moved) return
    moved = false
    e.stopImmediatePropagation()
    e.preventDefault()
  }
  node.style.touchAction = 'none'
  node.addEventListener('pointerdown', down)
  node.addEventListener('pointermove', move)
  node.addEventListener('pointerup', up)
  node.addEventListener('pointercancel', up)
  node.addEventListener('click', click, true)
  return {
    update: (f) => (drop = f),
    destroy: () => {
      node.removeEventListener('pointerdown', down)
      node.removeEventListener('pointermove', move)
      node.removeEventListener('pointerup', up)
      node.removeEventListener('pointercancel', up)
      node.removeEventListener('click', click, true)
    },
  }
}
