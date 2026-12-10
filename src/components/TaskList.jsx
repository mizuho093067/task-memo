import SortableArea from './SortableArea.jsx'
import TaskItem from './TaskItem.jsx'

// タスクの一覧（1列分）。削除の左のつまみをドラッグして列の中で並べ替えられる。
// onDragActiveChange(true/false) で並べ替え中かどうかを知らせる
function TaskList({ tasks, emptyMessage, simple = false, onMove, onToggle, onDelete, onChangeDeadline, onDragActiveChange }) {
  if (tasks.length === 0) return <p className="empty">{emptyMessage}</p>

  return (
    <SortableArea ids={tasks.map((t) => t.id)} onMove={onMove} onDragActiveChange={onDragActiveChange}>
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
    </SortableArea>
  )
}

export default TaskList
