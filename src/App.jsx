import { arrayMove } from '@dnd-kit/sortable'
import { useEffect, useRef, useState } from 'react'
import './App.css'
import DeadlinePicker from './components/DeadlinePicker.jsx'
import SyncBar from './components/SyncBar.jsx'
import TaskList from './components/TaskList.jsx'
import TrashList from './components/TrashList.jsx'
import { CHECK_DEADLINE, DEADLINES, sortByDeadline } from './deadlines.js'
import { isDeleted, isExpired } from './trash.js'
import { useSyncedTasks } from './useSyncedTasks.js'

function App() {
  // 保存先（端末内 / Google ログイン中はクラウド）の切り替えは useSyncedTasks が行う
  const { tasks, setTasks, user, loading, syncError } = useSyncedTasks()
  const [text, setText] = useState('')
  const [deadline, setDeadline] = useState(DEADLINES[0].id)
  const [dueDate, setDueDate] = useState('')
  // スマホで表示中のページ（0: タスク / 1: ★確認 / 2: 削除済み）
  const [page, setPage] = useState(0)
  // 並べ替え中は横スワイプ（ページ送り）を止める
  const [dragging, setDragging] = useState(false)
  const columnsRef = useRef(null)

  // 日付指定を選んだのに日付が空のときや、読み込み中は追加できない
  const canAdd = !loading && text.trim() !== '' && (deadline !== 'date' || dueDate !== '')

  const addTask = (e) => {
    e.preventDefault()
    if (!canAdd) return
    const task = {
      id: crypto.randomUUID(),
      title: text.trim(),
      deadline,
      createdAt: Date.now(),
      done: false,
    }
    if (deadline === 'date') task.dueDate = dueDate
    // 追加するたびに期限の早い順へ並べ直す
    setTasks(sortByDeadline([...tasks, task]))
    setText('')
  }

  const toggleTask = (id) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
  }

  // 削除はすぐには消さず、削除した日時を付けて「削除済み」に移す
  const deleteTask = (id) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, deletedAt: Date.now() } : t)))
  }

  // 削除済みから元に戻す（元の場所に戻る）
  const restoreTask = (id) => {
    setTasks(
      tasks.map((t) => {
        if (t.id !== id) return t
        const restored = { ...t }
        delete restored.deletedAt
        return restored
      }),
    )
  }

  // 削除済みから完全に消す（元に戻せない）
  const purgeTask = (id) => {
    const task = tasks.find((t) => t.id === id)
    if (!window.confirm(`「${task.title}」を完全に削除します。元に戻せません。よろしいですか？`)) return
    setTasks(tasks.filter((t) => t.id !== id))
  }

  // 削除から7日たったタスクを自動で消す（開いたときと、一覧が変わったときに確認）
  useEffect(() => {
    if (loading) return
    const now = Date.now()
    if (tasks.some((t) => isExpired(t, now))) setTasks(tasks.filter((t) => !isExpired(t, now)))
    // setTasks は毎回作り直される関数なので、tasks と loading の変化だけで確認する
  }, [tasks, loading]) // eslint-disable-line react-hooks/exhaustive-deps

  // 期限を変更する。日付指定以外に変えたときは日付を消す
  const changeTaskDeadline = (id, next) => {
    setTasks(
      tasks.map((t) => {
        if (t.id !== id) return t
        const updated = { ...t, deadline: next.deadline }
        if (next.deadline === 'date') updated.dueDate = next.dueDate
        else delete updated.dueDate
        return updated
      }),
    )
  }

  // ドラッグで並べ替えたとき（同じ列の中で動かすので、全体の並びの中で入れ替えればよい）
  const moveTask = (activeId, overId) => {
    const from = tasks.findIndex((t) => t.id === activeId)
    const to = tasks.findIndex((t) => t.id === overId)
    setTasks(arrayMove(tasks, from, to))
  }

  const changeNewDeadline = (next) => {
    setDeadline(next.deadline)
    setDueDate(next.dueDate)
  }

  // スマホ：横にスワイプしたら、表示中のページをタブに反映する
  const syncPageWithScroll = (e) => {
    const { scrollLeft, clientWidth } = e.currentTarget
    setPage(Math.round(scrollLeft / clientWidth))
  }

  // スマホ：タブをタップしたら、そのページまでスクロールする
  const showPage = (index) => {
    const columns = columnsRef.current
    columns.scrollTo({ left: index * columns.clientWidth, behavior: 'smooth' })
  }

  const activeTasks = tasks.filter((t) => !isDeleted(t))
  const mainTasks = activeTasks.filter((t) => t.deadline !== CHECK_DEADLINE)
  const checkTasks = activeTasks.filter((t) => t.deadline === CHECK_DEADLINE)
  const trashedTasks = tasks.filter(isDeleted)
  const countLabel = (list) => `${list.filter((t) => t.done).length}/${list.length}`

  const listHandlers = {
    onMove: moveTask,
    onToggle: toggleTask,
    onDelete: deleteTask,
    onChangeDeadline: changeTaskDeadline,
    onDragActiveChange: setDragging,
  }

  const pages = [
    {
      title: 'タスク',
      count: countLabel(mainTasks),
      content: <TaskList tasks={mainTasks} emptyMessage="タスクはまだありません" {...listHandlers} />,
    },
    {
      title: '★ 確認',
      count: countLabel(checkTasks),
      className: 'column-check',
      content: <TaskList tasks={checkTasks} emptyMessage="確認するタスクはありません" {...listHandlers} />,
    },
    {
      title: '削除済み',
      count: String(trashedTasks.length),
      className: 'column-trash',
      content: <TrashList tasks={trashedTasks} onRestore={restoreTask} onPurge={purgeTask} />,
    },
  ]

  return (
    <main className="board">
      <header className="board-header">
        <h1>タスクメモ</h1>
        <SyncBar user={user} syncError={syncError} />
      </header>

      <form className="add-form" onSubmit={addTask}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="新しいタスクを入力"
          aria-label="新しいタスク"
        />
        <DeadlinePicker
          name="new-deadline"
          deadline={deadline}
          dueDate={dueDate}
          onChange={changeNewDeadline}
        />
        <button type="submit" disabled={!canAdd}>
          追加
        </button>
      </form>

      {loading ? (
        <p className="empty">読み込み中…</p>
      ) : (
        <>
          {/* スマホだけに出すタブ。スワイプでもタップでもページを切り替えられる */}
          <div className="page-tabs" role="tablist">
            {pages.map((p, index) => (
              <button
                key={p.title}
                type="button"
                role="tab"
                aria-selected={page === index}
                className={`page-tab ${p.className ?? ''}`}
                onClick={() => showPage(index)}
              >
                {p.title} <span className="count">{p.count}</span>
              </button>
            ))}
          </div>

          {/* PC では3列で並べ、スマホでは横スワイプで1列ずつ見る */}
          <div
            className={dragging ? 'columns dragging' : 'columns'}
            ref={columnsRef}
            onScroll={syncPageWithScroll}
          >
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
      )}
    </main>
  )
}

export default App
