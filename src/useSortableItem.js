import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useCallback, useEffect, useRef } from 'react'

// 並べ替えできる1行（タスク・メモ共通）用のフック。
// 行の <li> に rowProps を、つまみ（DragHandle）に handleProps を渡す
export function useSortableItem(id) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id })

  // 並べ替えが始まったら（スマホはつまみを少し長押ししたら）、ブラウザのスクロールを止める。
  // 始まる前に指を動かしたとき（画面を下に引いて再読み込みするときなど）は、ふつうにスクロールさせる。
  // 横スワイプ（隣のページへの移動）は、つまみの上では CSS の touch-action: pan-y で止めている
  const draggingRef = useRef(false)
  useEffect(() => {
    draggingRef.current = isDragging
  }, [isDragging])

  const handleRef = useCallback(
    (node) => {
      setActivatorNodeRef(node)
      if (!node) return
      const preventScroll = (e) => {
        if (draggingRef.current) e.preventDefault()
      }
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
