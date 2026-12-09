import { useEffect, useState } from 'react'
import './App.css'
import DeadlinePicker from './components/DeadlinePicker.jsx'
import TaskItem from './components/TaskItem.jsx'
import { DEADLINES } from './deadlines.js'

const STORAGE_KEY = 'task-memo.tasks'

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
    if (!canAdd) return
    const task = { id: crypto.randomUUID(), title: text.trim(), deadline, done: false }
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

  const changeNewDeadline = (next) => {
    setDeadline(next.deadline)
    setDueDate(next.dueDate)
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

      {tasks.length === 0 ? (
        <p className="empty">タスクはまだありません</p>
      ) : (
        <>
          <p className="summary">
            {doneCount} / {tasks.length} 件完了（マークをタップすると期限を変更できます）
          </p>
          <ul className="task-list">
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onDelete={deleteTask}
                onChangeDeadline={changeTaskDeadline}
              />
            ))}
          </ul>
        </>
      )}
    </main>
  )
}

export default App
