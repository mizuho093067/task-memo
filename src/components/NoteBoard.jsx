import { useState } from 'react'
import { usePager } from '../usePager.js'
import NoteEditor from './NoteEditor.jsx'
import NoteList from './NoteList.jsx'

// メモ。一覧（「メモ・削除済み」の2ページ、PC は2列）と、右下の「＋」で開く画面いっぱいの書く画面
function NoteBoard({ notes, trash, trashCount, onAdd, onMove, onEdit, onDelete }) {
  const [writing, setWriting] = useState(false)
  // 並べ替え中は横スワイプ（ページ送り）を止める
  const [dragging, setDragging] = useState(false)
  const pager = usePager()

  // 書く画面を閉じたとき。何か書いてあれば一覧の一番上に足し、メモのページを表示する
  // 保存できたかどうかを返す（書く画面が、書きかけを消してよいかの判断に使う）
  const finishWriting = (text) => {
    setWriting(false)
    if (text === '') return true
    const saved = onAdd(text)
    if (saved) pager.showPage(0)
    return saved
  }

  const pages = [
    {
      title: 'メモ',
      count: String(notes.length),
      content: <NoteList notes={notes} onMove={onMove} onEdit={onEdit} onDelete={onDelete} onDragActiveChange={setDragging} />,
    },
    { title: '削除済み', count: String(trashCount), className: 'column-trash', content: trash },
  ]

  return (
    <>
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

      <button type="button" className="fab" onClick={() => setWriting(true)} aria-label="新しいメモを書く" title="新しいメモを書く">
        ＋
      </button>
      {writing && <NoteEditor onDone={finishWriting} />}
    </>
  )
}

export default NoteBoard
