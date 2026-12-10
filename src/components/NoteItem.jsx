import { useState } from 'react'
import { firstLine, hasMoreLines } from '../notes.js'
import { useSortableItem } from '../useSortableItem.js'
import DragHandle from './DragHandle.jsx'

// メモ1件。ふだんは最初の1行だけを出し、タップすると全文を開く（もう一度タップで閉じる）。
// 行にはつまみ（並べ替え）と削除だけを置く
function NoteItem({ note, onDelete }) {
  const { isDragging, rowProps, handleProps } = useSortableItem(note.id)
  const [open, setOpen] = useState(false)
  const summary = firstLine(note.title)

  return (
    <li {...rowProps} className={['task', 'note', open && 'open', isDragging && 'dragging'].filter(Boolean).join(' ')}>
      <div className="task-row">
        <button type="button" className="note-text" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? (
            note.title
          ) : (
            <>
              <span className="note-summary">{summary}</span>
              {hasMoreLines(note.title) && <span className="note-more">…</span>}
            </>
          )}
        </button>
        <DragHandle handleProps={handleProps} label={`メモ「${summary}」を並べ替え`} />
        <button className="delete" onClick={() => onDelete(note.id)} aria-label={`メモ「${summary}」を削除`}>
          削除
        </button>
      </div>
    </li>
  )
}

export default NoteItem
