import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useCallback } from 'react'

// 並べ替えできる1行（タスク・メモ共通）用のフック。
// 行の <li> に rowProps を、つまみ（DragHandle）に handleProps を渡す
export function useSortableItem(id) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id })

  // つまみに指が触れている間は、ブラウザのスクロールや横スワイプ（隣のページへの移動）を止める。
  // touch-action: none だけでは止まらないブラウザ（iPhone の Safari など）があるため
  const handleRef = useCallback(
    (node) => {
      setActivatorNodeRef(node)
      if (!node) return
      const preventScroll = (e) => e.preventDefault()
      node.addEventListener('touchmove', preventScroll, { passive: false })
      return () => {
        node.removeEventListener('touchmove', preventScroll)
        setActivatorNodeRef(null)
      }
    },
    [setActivatorNodeRef],
  )

  return {
    isDragging,
    rowProps: { ref: setNodeRef, style: { transform: CSS.Translate.toString(transform), transition } },
    handleProps: { ref: handleRef, ...attributes, ...listeners },
  }
}
