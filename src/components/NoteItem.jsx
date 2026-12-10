import { useEffect, useRef, useState } from 'react'
import { firstLine, hasMoreLines } from '../notes.js'
import { useSortableItem } from '../useSortableItem.js'
import DragHandle from './DragHandle.jsx'

// メモ1件。ふだんは最初の1行だけを出し、タップすると全文が開いてその場で書き直せる
// （ほかの場所をタップすると保存して閉じる。Esc で取り消し）。
// つまみと削除は右上に寄せ、全文は横幅いっぱい（つまみと削除の下まで）に流す
function NoteItem({ note, onEdit, onDelete }) {
  const { isDragging, rowProps, handleProps } = useSortableItem(note.id)
  const [editing, setEditing] = useState(false)
  const bodyRef = useRef(null)
  // Esc で取り消したときは、続いて起きる blur で保存しない
  const cancelledRef = useRef(false)
  const summary = firstLine(note.title)

  // 開いたら全文を入れて、最後に文字入力の位置を置く
  useEffect(() => {
    const body = bodyRef.current
    if (!editing || !body) return
    body.textContent = note.title
    body.focus()
    const range = document.createRange()
    range.selectNodeContents(body)
    range.collapse(false)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    // 開いた時点の本文だけを入れる（書いている途中に同期で上書きしない）
  }, [editing]) // eslint-disable-line react-hooks/exhaustive-deps

  const startEdit = () => {
    cancelledRef.current = false
    setEditing(true)
  }

  // 空にしたときや変わっていないときは元のまま
  const save = () => {
    const text = bodyRef.current?.innerText.trim()
    if (!cancelledRef.current && text && text !== note.title) onEdit(note.id, text)
    setEditing(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      cancelledRef.current = true
      e.currentTarget.blur()
    }
  }

  return (
    <li
      {...rowProps}
      className={['task', 'note', editing && 'open', isDragging && 'dragging'].filter(Boolean).join(' ')}
    >
      <div className="note-controls">
        <DragHandle handleProps={handleProps} label={`メモ「${summary}」を並べ替え`} />
        <button className="delete" onClick={() => onDelete(note.id)} aria-label={`メモ「${summary}」を削除`}>
          削除
        </button>
      </div>
      {editing ? (
        <div
          ref={bodyRef}
          className="note-body editing"
          contentEditable="plaintext-only"
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="メモを書き直す"
          onBlur={save}
          onKeyDown={handleKeyDown}
        />
      ) : (
        <button type="button" className="note-body" onClick={startEdit} title="タップで全文を開いて書き直す">
          <span className="note-summary">{summary}</span>
          {hasMoreLines(note.title) && <span className="note-more">…</span>}
        </button>
      )}
    </li>
  )
}

export default NoteItem
