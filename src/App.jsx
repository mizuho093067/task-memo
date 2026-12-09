import { useEffect, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'task-memo.tasks'

// 期限の選択肢。mark はタスクに表示する記号（日付指定はマークの代わりに日付を表示）
const DEADLINES = [
  { id: 'soon', mark: 'S', label: 'すぐに' },
  { id: 'date', mark: '日', label: '日付指定' },
  { id: 'week', mark: 'W', label: '1週間以内' },
  { id: 'month', mark: 'M', label: '1ヵ月以内' },
  { id: 'year', mark: 'Y', label: '年内' },
  { id: 'future', mark: 'F', label: 'いつか' },
]

const findDeadline = (id) => DEADLINES.find((d) => d.id === id)

// 'YYYY-MM-DD' を表示用に変換する
const formatShortDate = (date) => {
  const [, month, day] = date.split('-').map(Number)
  return `${month}/${day}`
}

const formatLongDate = (date) => {
  const [year, month, day] = date.split('-').map(Number)
  return `${year}年${month}月${day}日`
}

// タスクに表示するマークと説明。期限がない古いタスクは null
const getTaskMark = (task) => {
  const deadline = findDeadline(task.deadline)
  if (!deadline) return null
  if (deadline.id === 'date') {
    return { id: 'date', text: formatShortDate(task.dueDate), label: formatLongDate(task.dueDate) }
  }
  return { id: deadline.id, text: deadline.mark, label: deadline.label }
}

// 保存済みのタスクを読み込む。データが壊れている場合は空の一覧から始める
const loadTasks = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [text, setText] = useState('')
  const [deadline, setDeadline] = useState(DEADLINES[0].id)
  const [dueDate, setDueDate] = useState('')

  // 日付指定を選んだのに日付が空のときは追加できない
  const canAdd = text.trim() !== '' && (deadline !== 'date' || dueDate !== '')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  const addTask = (e) => {
    e.preventDefault()
    const title = text.trim()
    if (!canAdd) return
    const task = { id: crypto.randomUUID(), title, deadline, done: false }
    if (deadline === 'date') task.dueDate = dueDate
    setTasks([...tasks, task])
    setText('')
  }

  const toggleTask = (id) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
  }

  const deleteTask = (id) => {
    setTasks(tasks.filter((t) => t.id !== id))
  }

  const doneCount = tasks.filter((t) => t.done).length

  return (
    <main className="board">
      <h1>タスクボード</h1>

      <form className="add-form" onSubmit={addTask}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="新しいタスクを入力"
          aria-label="新しいタスク"
        />
        <fieldset className="deadline-picker">
          <legend>期限</legend>
          {DEADLINES.map((d) => (
            <label key={d.id} className={`deadline-option deadline-${d.id}`}>
              <input
                type="radio"
                name="deadline"
                value={d.id}
                checked={deadline === d.id}
                onChange={() => setDeadline(d.id)}
              />
              <span className="mark">{d.mark}</span>
              {d.id === 'date' ? (
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => {
                    setDueDate(e.target.value)
                    setDeadline('date')
                  }}
                  onFocus={() => setDeadline('date')}
                  aria-label="期限の日付"
                />
              ) : (
                d.label
              )}
            </label>
          ))}
        </fieldset>
        <button type="submit" disabled={!canAdd}>
          追加
        </button>
      </form>

      {tasks.length === 0 ? (
        <p className="empty">タスクはまだありません</p>
      ) : (
        <>
          <p className="summary">
            {doneCount} / {tasks.length} 件完了
          </p>
          <ul className="task-list">
            {tasks.map((task) => {
              // 期限機能を追加する前に保存したタスクには期限がないので、マークを出さない
              const mark = getTaskMark(task)
              return (
                <li key={task.id} className={task.done ? 'task done' : 'task'}>
                  <label>
                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={() => toggleTask(task.id)}
                    />
                    {mark && (
                      <span
                        className={`mark deadline-${mark.id}`}
                        title={mark.label}
                        aria-label={`期限: ${mark.label}`}
                      >
                        {mark.text}
                      </span>
                    )}
                    <span className="title">{task.title}</span>
                  </label>
                  <button
                    className="delete"
                    onClick={() => deleteTask(task.id)}
                    aria-label={`「${task.title}」を削除`}
                  >
                    削除
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </main>
  )
}

export default App
