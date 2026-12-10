import { useState } from 'react'
import { usePager } from '../usePager.js'
import NoteList from './NoteList.jsx'

// メモ。複数行の文章を追加し、「メモ・削除済み」の2ページ（PC は2列）で見る
function NoteBoard({ notes, trash, trashCount, onAdd, onMove, onDelete }) {
  const [text, setText] = useState('')
  // 並べ替え中は横スワイプ（ページ送り）を止める
  const [dragging, setDragging] = useState(false)
  const pager = usePager()

  const addNote = (e) => {
    e.preventDefault()
    if (text.trim() === '') return
    onAdd(text.trim())
    setText('')
  }

  const pages = [
    {
      title: 'メモ',
      count: String(notes.length),
      content: <NoteList notes={notes} onMove={onMove} onDelete={onDelete} onDragActiveChange={setDragging} />,
    },
    { title: '削除済み', count: String(trashCount), className: 'column-trash', content: trash },
  ]

  return (
    <>
      <form className="add-form note-form" onSubmit={addNote}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="メモを入力（改行もできます）"
          aria-label="新しいメモ"
          rows={2}
        />
        <button type="submit" disabled={text.trim() === ''}>
          追加
        </button>
      </form>

      {/* スマホだけに出すタブ。スワイプでもタップでもページを切り替えられる */}
      <div className="page-tabs" role="tablist">
        {pages.map((p, index) => (
          <button
            key={p.title}
            type="button"
            role="tab"
            aria-selected={pager.page === index}
            className={`page-tab ${p.className ?? ''}`}
            onClick={() => pager.showPage(index)}
          >
            {p.title} <span className="count">{p.count}</span>
          </button>
        ))}
      </div>

      {/* PC では2列で並べ、スマホでは横スワイプで1列ずつ見る */}
      <div className={dragging ? 'columns columns-note dragging' : 'columns columns-note'} ref={pager.ref} onScroll={pager.onScroll}>
        {pages.map((p) => (
          <section key={p.title} className={`column ${p.className ?? ''}`} aria-label={p.title}>
            <h2 className="column-title">
              {p.title} <span className="count">{p.count}</span>
            </h2>
            {p.content}
          </section>
        ))}
      </div>
    </>
  )
}

export default NoteBoard
