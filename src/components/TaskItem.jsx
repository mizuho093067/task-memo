import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useCallback, useState } from 'react'
import { getTaskMark } from '../deadlines.js'
import DeadlinePicker from './DeadlinePicker.jsx'

// タスク1件。マークをタップすると期限を選び直せる。削除の左のつまみをドラッグすると並べ替えられる。
// simple のとき（個別メモ）は期限のマークを出さないシンプルなチェックリストの1行
function TaskItem({ task, simple = false, onToggle, onDelete, onChangeDeadline }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id })
  // 期限を選び直している間の値。null のときは閉じている
  const [editing, setEditing] = useState(null)

  // つまみに指が触れている間は、ブラウザのスクロールや横スワイプ（確認ページへの移動）を止める。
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
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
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
        <button
          type="button"
          ref={handleRef}
          className="drag-handle"
          aria-label={`「${task.title}」を並べ替え`}
          title="ドラッグして並べ替え"
          {...attributes}
          {...listeners}
        >
          <svg viewBox="0 0 10 16" width="10" height="16" aria-hidden="true">
            <circle cx="2" cy="2" r="1.5" />
            <circle cx="8" cy="2" r="1.5" />
            <circle cx="2" cy="8" r="1.5" />
            <circle cx="8" cy="8" r="1.5" />
            <circle cx="2" cy="14" r="1.5" />
            <circle cx="8" cy="14" r="1.5" />
          </svg>
        </button>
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
