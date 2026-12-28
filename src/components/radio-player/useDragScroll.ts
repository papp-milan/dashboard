import { useRef, type MouseEvent, type PointerEvent } from "react"

const DRAG_THRESHOLD = 5

/** Lets a mouse drag a horizontal scroller; touch keeps its native scrolling. */
export function useDragScroll<T extends HTMLElement>() {
    const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)
    const suppressClick = useRef(false)

    const onPointerDown = (event: PointerEvent<T>) => {
        suppressClick.current = false
        if (event.pointerType !== "mouse" || event.button !== 0) return
        drag.current = { x: event.clientX, left: event.currentTarget.scrollLeft, moved: false }
    }

    const onPointerMove = (event: PointerEvent<T>) => {
        const state = drag.current
        if (!state) return
        // The button was released outside the scroller before the drag started.
        if (!(event.buttons & 1)) { drag.current = null; return }
        const distance = event.clientX - state.x
        if (!state.moved) {
            if (Math.abs(distance) < DRAG_THRESHOLD) return
            state.moved = true
            event.currentTarget.setPointerCapture(event.pointerId)
            event.currentTarget.dataset.dragging = "true"
        }
        event.currentTarget.scrollLeft = state.left - distance / (event.currentTarget.currentCSSZoom ?? 1)
    }

    const endDrag = (event: PointerEvent<T>) => {
        if (drag.current?.moved) suppressClick.current = true
        drag.current = null
        delete event.currentTarget.dataset.dragging
    }

    const onClickCapture = (event: MouseEvent<T>) => {
        // Keyboard clicks have detail 0 and must always work.
        if (suppressClick.current && event.detail > 0) {
            event.preventDefault()
            event.stopPropagation()
        }
        suppressClick.current = false
    }

    return { onPointerDown, onPointerMove, onPointerUp: endDrag, onPointerCancel: endDrag, onClickCapture }
}
