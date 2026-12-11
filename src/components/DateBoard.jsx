import { useState } from 'react'
import { CHECK_DEADLINE, DEADLINES, FUTURE_DEADLINE } from '../deadlines.js'
import { usePager } from '../usePager.js'
import DeadlinePicker from './DeadlinePicker.jsx'
import GrowingTextarea from './GrowingTextarea.jsx'
import TaskList from './TaskList.jsx'

// 日付順メモ。期限を選んで追加し、「タスク・★確認・いつか・削除済み」の4ページ（PC は4列）で見る
function DateBoard({ tasks, trash, trashCount, onAdd, listHandlers }) {
  const [text, setText] = useState('')
  const [deadline, setDeadline] = useState(DEADLINES[0].id)
  const [dueDate, setDueDate] = useState('')
  // 並べ替え中は横スワイプ（ページ送り）を止める
  const [dragging, setDragging] = useState(false)
  const pager = usePager()

  // 日付指定を選んだのに日付が空のときは追加できない
  const canAdd = text.trim() !== '' && (deadline !== 'date' || dueDate !== '')

  const addTask = (e) => {
    e.preventDefault()
    if (!canAdd) return
    const task = { id: crypto.randomUUID(), title: text.trim(), deadline, createdAt: Date.now() }
    if (deadline === 'date') task.dueDate = dueDate
    onAdd(task)
    setText('')
  }

  const changeNewDeadline = (next) => {
    setDeadline(next.deadline)
    setDueDate(next.dueDate)
  }

  const mainTasks = tasks.filter((t) => t.deadline !== CHECK_DEADLINE && t.deadline !== FUTURE_DEADLINE)
  const checkTasks = tasks.filter((t) => t.deadline === CHECK_DEADLINE)
  const futureTasks = tasks.filter((t) => t.deadline === FUTURE_DEADLINE)
  const handlers = { ...listHandlers, onDragActiveChange: setDragging }

  const pages = [
    {
      title: 'タスク',
      count: String(mainTasks.length),
      content: <TaskList tasks={mainTasks} emptyMessage="タスクはまだありません" {...handlers} />,
    },
    {
      title: '★ 確認',
      count: String(checkTasks.length),
      className: 'column-check',
      content: <TaskList tasks={checkTasks} emptyMessage="確認するタスクはありません" {...handlers} />,
    },
    {
      title: 'いつか',
      count: String(futureTasks.length),
      className: 'column-future',
      content: <TaskList tasks={futureTasks} emptyMessage="いつかのタスクはありません" {...handlers} />,
    },
    { title: '削除済み', count: String(trashCount), className: 'column-trash', content: trash },
  ]

  return (
    <>
      <form className="add-form" onSubmit={addTask}>
        <GrowingTextarea
          className="add-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // 改行は Enter。PC は Ctrl（⌘）+ Enter でも追加できる
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) e.currentTarget.form.requestSubmit()
          }}
          placeholder="新しいタスクを入力"
          aria-label="新しいタスク"
        />
        <DeadlinePicker name="new-deadline" deadline={deadline} dueDate={dueDate} onChange={changeNewDeadline} />
        <button type="submit" disabled={!canAdd}>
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

      {/* PC では4列で並べ、スマホでは横スワイプで1列ずつ見る */}
      <div className={dragging ? 'columns dragging' : 'columns'} ref={pager.ref} onScroll={pager.onScroll}>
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

export default DateBoard
