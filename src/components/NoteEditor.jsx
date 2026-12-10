import { useEffect, useRef, useState } from 'react'

// 書きかけの文章を端末に一時保存するキー（うっかり閉じても、次に開いたとき続きから書ける）
const DRAFT_KEY = 'task-memo.noteDraft'

// 画面いっぱいの白紙でメモを書く画面。
// 「← 戻る」「OK」、Android の戻る操作のどれでも、書いた内容を onDone(本文) で返して閉じる（空なら '' を返す）
function NoteEditor({ onDone }) {
  const [text, setText] = useState(() => localStorage.getItem(DRAFT_KEY) ?? '')
  const textRef = useRef(text)
  const onDoneRef = useRef(onDone)
  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  const changeText = (value) => {
    setText(value)
    textRef.current = value
    localStorage.setItem(DRAFT_KEY, value)
  }

  // 開いている間は履歴を1つ積み、戻る操作（popstate）で保存して閉じる。
  // 「← 戻る」「OK」ボタンも history.back() で同じ流れにそろえる
  useEffect(() => {
    window.history.pushState({ noteEditor: true }, '')
    const finish = () => {
      localStorage.removeItem(DRAFT_KEY)
      onDoneRef.current(textRef.current.trim())
    }
    window.addEventListener('popstate', finish)
    // 後ろの一覧がスクロールしないようにする
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('popstate', finish)
      document.body.style.overflow = ''
    }
  }, [])

  const close = () => window.history.back()

  return (
    <div className="note-editor" role="dialog" aria-label="メモを書く">
      <div className="note-editor-bar">
        <button type="button" className="note-editor-back" onClick={close}>
          ← 戻る
        </button>
        <span className="note-editor-title">新しいメモ</span>
        <button type="button" className="note-editor-ok" onClick={close}>
          OK
        </button>
      </div>
      <textarea
        className="note-editor-text"
        value={text}
        onChange={(e) => changeText(e.target.value)}
        placeholder="ここにメモを書きます"
        aria-label="メモの本文"
        autoFocus
      />
    </div>
  )
}

export default NoteEditor
