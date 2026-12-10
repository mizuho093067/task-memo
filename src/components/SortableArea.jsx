import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'

// 中の行をつまみのドラッグで上下に並べ替えられる範囲（タスク・メモ共通）。
// ids は並んでいる行の id。onDragActiveChange(true/false) で並べ替え中かどうかを知らせる
function SortableArea({ ids, onMove, onDragActiveChange, children }) {
  // マウス・指はつまみを少し動かしたらドラッグ開始。キーボードでも並べ替えられる
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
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
