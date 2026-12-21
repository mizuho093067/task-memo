import { closestCenter, DndContext, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core'
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'

// 中の行をつまみのドラッグで上下に並べ替えられる範囲（タスク・メモ共通）。
// ids は並んでいる行の id。onDragActiveChange(true/false) で並べ替え中かどうかを知らせる
function SortableArea({ ids, onMove, onDragActiveChange, children }) {
  // マウスはつまみを少し動かしたらドラッグ開始。指はつまみを少し長押ししてから動かすと開始
  // （すぐに動かしたときは、画面を下に引いて再読み込みするなどのふつうの操作になる）。キーボードでも並べ替えられる
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
      onDragStart={() => onDragActiveChange(true)}
      onDragCancel={() => onDragActiveChange(false)}
      onDragEnd={({ active, over }) => {
        onDragActiveChange(false)
        if (over && active.id !== over.id) onMove(active.id, over.id)
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  )
}

export default SortableArea
