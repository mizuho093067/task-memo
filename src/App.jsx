import { useEffect, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'task-memo.tasks'

// 期限の選択肢。mark はタスクに表示する記号
const DEADLINES = [
  { id: 'soon', mark: 'S', label: 'すぐに' },
  { id: 'week', mark: 'W', label: '1週間以内' },
  { id: 'month', mark: 'M', label: '1ヵ月以内' },
  { id: 'year', mark: 'Y', label: '年内' },
  { id: 'future', mark: 'F', label: 'いつか' },
]

const findDeadline = (id) => DEADLINES.find((d) => d.id === id)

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

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  const addTask = (e) => {
    e.preventDefault()
    const title = text.trim()
    if (!title) return
    setTasks([...tasks, { id: crypto.randomUUID(), title, deadline, done: false }])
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
              {d.label}
            </label>
          ))}
        </fieldset>
        <button type="submit" disabled={!text.trim()}>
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
              const taskDeadline = findDeadline(task.deadline)
              return (
                <li key={task.id} className={task.done ? 'task done' : 'task'}>
                  <label>
                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={() => toggleTask(task.id)}
                    />
                    {taskDeadline && (
                      <span
                        className={`mark deadline-${taskDeadline.id}`}
                        title={taskDeadline.label}
                        aria-label={`期限: ${taskDeadline.label}`}
                      >
                        {taskDeadline.mark}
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
