import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import TaskItem from './TaskItem.jsx'

// タスクの一覧（1列分）。削除の左のつまみをドラッグして列の中で並べ替えられる。
// onDragActiveChange(true/false) で並べ替え中かどうかを知らせる
function TaskList({ tasks, emptyMessage, simple = false, onMove, onToggle, onDelete, onChangeDeadline, onDragActiveChange }) {
  // マウス・指はつまみを少し動かしたらドラッグ開始。キーボードでも並べ替えられる
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  if (tasks.length === 0) return <p className="empty">{emptyMessage}</p>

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
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <ul className="task-list">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              simple={simple}
              onToggle={onToggle}
              onDelete={onDelete}
              onChangeDeadline={onChangeDeadline}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  )
}

export default TaskList
