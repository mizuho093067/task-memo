import { useLayoutEffect, useRef, useState } from 'react'
import { getTaskMark } from '../deadlines.js'
import { useSortableItem } from '../useSortableItem.js'
import DeadlinePicker from './DeadlinePicker.jsx'
import DragHandle from './DragHandle.jsx'

// タスク1件。ふだんは1行だけ出し、文字をタップすると全文が見える大きさの入力欄で書き直せる
// （Enter かほかをタップで保存、Esc で取り消し）。
// マークをタップすると期限を選び直せる。削除の左のつまみをドラッグすると並べ替えられる。
// simple のとき（個別メモ）は期限のマークを出さない
function TaskItem({ task, simple = false, onEdit, onDelete, onChangeDeadline }) {
  const { isDragging, rowProps, handleProps } = useSortableItem(task.id)
  // 期限を選び直している間の値。null のときは閉じている
  const [editing, setEditing] = useState(null)
  // 書き直している間の文字。null のときは書き直していない
  const [titleDraft, setTitleDraft] = useState(null)
  // Esc で取り消したときは、続いて起きる blur で保存しない
  const cancelledRef = useRef(false)
  const titleInputRef = useRef(null)
  const mark = getTaskMark(task)

  const openEditor = () => {
    setEditing(editing ? null : { deadline: task.deadline ?? null, dueDate: task.dueDate ?? '' })
  }

  // 入力欄の高さを中身に合わせて伸ばし、全文が見えるようにする
  useLayoutEffect(() => {
    const input = titleInputRef.current
    if (!input) return
    input.style.height = 'auto'
    input.style.height = `${input.scrollHeight + input.offsetHeight - input.clientHeight}px`
  }, [titleDraft])

  const startTitleEdit = () => {
    cancelledRef.current = false
    setTitleDraft(task.title)
  }

  // 空にしたときや変わっていないときは元のまま
  const saveTitle = () => {
    // タスクは1行なので、改行はスペースにする
    const title = titleDraft?.replace(/\s*\n\s*/g, ' ').trim()
    if (!cancelledRef.current && title && title !== task.title) onEdit(task.id, title)
    setTitleDraft(null)
  }

  const handleTitleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault()
      e.currentTarget.blur()
    }
    if (e.key === 'Escape') {
      e.stopPropagation()
      cancelledRef.current = true
      e.currentTarget.blur()
    }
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
      className={['task', isDragging && 'dragging'].filter(Boolean).join(' ')}
      onKeyDown={(e) => e.key === 'Escape' && setEditing(null)}
    >
      <div className="task-row">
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
        {titleDraft === null ? (
          <button type="button" className="title title-button" onClick={startTitleEdit} title="タップで書き直す">
            {task.title}
          </button>
        ) : (
          <textarea
            ref={titleInputRef}
            className="title-input"
            rows={1}
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={handleTitleKeyDown}
            enterKeyHint="done"
            aria-label="タスクを書き直す"
            autoFocus
          />
        )}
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
