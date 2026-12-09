import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { useEffect, useState } from 'react'
import './App.css'
import DeadlinePicker from './components/DeadlinePicker.jsx'
import TaskItem from './components/TaskItem.jsx'
import { DEADLINES, sortByDeadline } from './deadlines.js'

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

  // マウス・指はつまみを少し動かしたらドラッグ開始。キーボードでも並べ替えられる
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  // 日付指定を選んだのに日付が空のときは追加できない
  const canAdd = text.trim() !== '' && (deadline !== 'date' || dueDate !== '')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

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

  // ドラッグで並べ替えたとき
  const moveTask = ({ active, over }) => {
    if (!over || active.id === over.id) return
    const from = tasks.findIndex((t) => t.id === active.id)
    const to = tasks.findIndex((t) => t.id === over.id)
    setTasks(arrayMove(tasks, from, to))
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
            {doneCount} / {tasks.length} 件完了（マークをタップで期限を変更、左端のつまみをドラッグで並べ替え）
          </p>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis, restrictToParentElement]}
            onDragEnd={moveTask}
          >
            <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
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
            </SortableContext>
          </DndContext>
        </>
      )}
    </main>
  )
}

export default App
