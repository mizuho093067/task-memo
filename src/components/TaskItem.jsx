import { useState } from 'react'
import { getTaskMark } from '../deadlines.js'
import { useSortableItem } from '../useSortableItem.js'
import DeadlinePicker from './DeadlinePicker.jsx'
import DragHandle from './DragHandle.jsx'

// タスク1件。マークをタップすると期限を選び直せる。削除の左のつまみをドラッグすると並べ替えられる。
// simple のとき（個別メモ）は期限のマークを出さないシンプルなチェックリストの1行
function TaskItem({ task, simple = false, onToggle, onDelete, onChangeDeadline }) {
  const { isDragging, rowProps, handleProps } = useSortableItem(task.id)
  // 期限を選び直している間の値。null のときは閉じている
  const [editing, setEditing] = useState(null)
  const mark = getTaskMark(task)
  const checkboxId = `task-${task.id}`

  const openEditor = () => {
    setEditing(editing ? null : { deadline: task.deadline ?? null, dueDate: task.dueDate ?? '' })
  }

  // S/W/M/Y/F はその場で確定。日付指定は日付が入ったときに確定する
  const changeDeadline = (next) => {
    if (next.deadline === 'date' && !next.dueDate) {
      setEditing(next)
      return
    }
    onChangeDeadline(task.id, next)
    setEditing(null)
  }

  return (
    <li
      {...rowProps}
      className={['task', task.done && 'done', isDragging && 'dragging'].filter(Boolean).join(' ')}
      onKeyDown={(e) => e.key === 'Escape' && setEditing(null)}
    >
      <div className="task-row">
        <input
          id={checkboxId}
          type="checkbox"
          checked={task.done}
          onChange={() => onToggle(task.id)}
        />
        {!simple && (
          <button
            type="button"
            className={mark ? `mark mark-button ${mark.className}` : 'mark mark-button mark-empty'}
            onClick={openEditor}
            title={mark ? `${mark.label}（タップで変更）` : '期限を設定'}
            aria-label={mark ? `期限: ${mark.label}。タップで変更` : '期限を設定'}
            aria-expanded={editing !== null}
          >
            {mark ? mark.text : '+'}
          </button>
        )}
        <label htmlFor={checkboxId} className="title">
          {task.title}
        </label>
        <DragHandle handleProps={handleProps} label={`「${task.title}」を並べ替え`} />
        <button className="delete" onClick={() => onDelete(task.id)} aria-label={`「${task.title}」を削除`}>
          削除
        </button>
      </div>
      {editing && (
        <div className="deadline-editor">
          <DeadlinePicker
            name={`deadline-${task.id}`}
            deadline={editing.deadline}
            dueDate={editing.dueDate}
            onChange={changeDeadline}
            autoFocus
          />
          <button type="button" className="editor-close" onClick={() => setEditing(null)}>
            閉じる
          </button>
        </div>
      )}
    </li>
  )
}

export default TaskItem
