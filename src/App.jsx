import { arrayMove } from '@dnd-kit/sortable'
import { useEffect, useState } from 'react'
import './App.css'
import DateBoard from './components/DateBoard.jsx'
import MemoBoard from './components/MemoBoard.jsx'
import ModeSwitch from './components/ModeSwitch.jsx'
import NoteBoard from './components/NoteBoard.jsx'
import SyncBar from './components/SyncBar.jsx'
import TrashList from './components/TrashList.jsx'
import YearlyBoard from './components/YearlyBoard.jsx'
import { sortByDeadline } from './deadlines.js'
import { firstLine, isNote, NOTE_TYPE } from './notes.js'
import { createTab, touchTab } from './tabs.js'
import { isDeleted, isExpired } from './trash.js'
import { useSyncedData } from './useSyncedData.js'
import { insertDueYearly, isYearly, sortYearly, tagYearlyCopies, YEARLY_TYPE } from './yearly.js'

// 最後に開いていたメモの種類（date: 日付順 / memo: 個別 / note: メモ / yearly: 年間）。端末ごとに覚える
const MODE_KEY = 'task-memo.mode'
const MODES = ['date', 'memo', 'note', 'yearly']
const loadMode = () => {
  const saved = localStorage.getItem(MODE_KEY)
  return MODES.includes(saved) ? saved : 'date'
}

// タスク（tasks）とタブ（tabs）を持ち、日付順・個別・メモの操作をまとめる。
// tasks のうち type: 'note' はメモ、type: 'yearly' は年間、tabId があるものは個別メモ、どれでもないものは日付順メモ
function App() {
  // 保存先（端末内 / Google ログイン中はクラウド）の切り替えは useSyncedData が行う
  const { tasks, tabs, saveData, user, loading, synced, syncError } = useSyncedData()
  const [mode, setMode] = useState(loadMode)
  // 年間の項目を日付順メモに入れるか確かめる時刻。別のアプリから戻ってきたときにも確かめ直す
  const [checkedAt, setCheckedAt] = useState(Date.now)

  const changeMode = (nextMode) => {
    setMode(nextMode)
    localStorage.setItem(MODE_KEY, nextMode)
  }

  // タスクを保存する。個別メモのタスクを操作したときは、そのタブを「使った」ことにする
  const saveTasks = (nextTasks, tabId) =>
    saveData(tabId ? { tasks: nextTasks, tabs: touchTab(tabs, tabId) } : { tasks: nextTasks })

  const tabIdOf = (taskId) => tasks.find((t) => t.id === taskId)?.tabId

  // ---- タスクの操作 ----

  // 日付順メモ：追加するたびに期限の早い順へ並べ直す
  const addDateTask = (task) => saveTasks(sortByDeadline([...tasks, task]))

  // 個別メモ：タブの一番上に足す
  const addMemoTask = (tabId, title) =>
    saveTasks([{ id: crypto.randomUUID(), title, tabId, createdAt: Date.now() }, ...tasks], tabId)

  // 年間：月・日にちの順に並べる
  const addYearlyTask = (month, day, title) =>
    saveTasks(
      sortYearly([...tasks, { id: crypto.randomUUID(), type: YEARLY_TYPE, title, month, day, createdAt: Date.now() }]),
    )

  // メモ：一番上に足す
  const addNote = (text) =>
    saveTasks([{ id: crypto.randomUUID(), type: NOTE_TYPE, title: text, createdAt: Date.now() }, ...tasks])

  // 文字の書き直し（タスク・メモ共通）
  const editTask = (id, title) =>
    saveTasks(
      tasks.map((t) => (t.id === id ? { ...t, title } : t)),
      tabIdOf(id),
    )

  // 削除はすぐには消さず、削除した日時を付けて「削除済み」に移す
  const deleteTask = (id) =>
    saveTasks(
      tasks.map((t) => (t.id === id ? { ...t, deletedAt: Date.now() } : t)),
      tabIdOf(id),
    )

  // ドラッグで並べ替えたとき（同じ列の中で動かすので、全体の並びの中で入れ替えればよい）
  const moveTask = (activeId, overId) => {
    const from = tasks.findIndex((t) => t.id === activeId)
    const to = tasks.findIndex((t) => t.id === overId)
    saveTasks(arrayMove(tasks, from, to), tabIdOf(activeId))
  }

  // 期限を変更する（日付順メモ）。日付指定以外に変えたときは日付を消す。
  // 年間の項目は日にち（next.day）を変えて、並べ直す
  const changeTaskDeadline = (id, next) => {
    if (next.day !== undefined) {
      saveTasks(sortYearly(tasks.map((t) => (t.id === id ? { ...t, day: next.day } : t))))
      return
    }
    saveTasks(
      tasks.map((t) => {
        if (t.id !== id) return t
        const updated = { ...t, deadline: next.deadline }
        if (next.deadline === 'date') updated.dueDate = next.dueDate
        else delete updated.dueDate
        return updated
      }),
    )
  }

  // 削除済みから元に戻す（元の場所に戻る）。削除したタブのタスクなら、タブも元に戻す
  const restoreTask = (id) => {
    const task = tasks.find((t) => t.id === id)
    const nextTasks = tasks.map((t) => {
      if (t.id !== id) return t
      const restored = { ...t }
      delete restored.deletedAt
      return restored
    })
    const nextTabs = tabs.map((t) => {
      if (t.id !== task.tabId || !isDeleted(t)) return t
      const restored = { ...t, lastUsedAt: Date.now() }
      delete restored.deletedAt
      return restored
    })
    saveData({ tasks: nextTasks, tabs: nextTabs })
  }

  // 削除済みから完全に消す（元に戻せない）
  const purgeTask = (id) => {
    const task = tasks.find((t) => t.id === id)
    const name = `${isNote(task) ? 'メモ' : ''}「${firstLine(task.title).slice(0, 30)}」`
    if (!window.confirm(`${name}を完全に削除します。元に戻せません。よろしいですか？`)) return
    saveTasks(tasks.filter((t) => t.id !== id))
  }

  // ---- 個別メモのタブの操作 ----

  const addTab = (name) => saveData({ tabs: [...tabs, createTab(name)] })

  const renameTab = (id, name) => saveData({ tabs: tabs.map((t) => (t.id === id ? { ...t, name } : t)) })

  // タブを削除する。中のタスクは削除済みに移す（7日間は戻せる）。タスクが1つもないタブはそのまま消す
  const deleteTab = (id) => {
    if (!tasks.some((t) => t.tabId === id)) {
      saveData({ tabs: tabs.filter((t) => t.id !== id) })
      return
    }
    const now = Date.now()
    saveData({
      tabs: tabs.map((t) => (t.id === id ? { ...t, deletedAt: now } : t)),
      tasks: tasks.map((t) => (t.tabId === id && !isDeleted(t) ? { ...t, deletedAt: now } : t)),
    })
  }

  useEffect(() => {
    const recheck = () => document.visibilityState === 'visible' && setCheckedAt(Date.now())
    document.addEventListener('visibilitychange', recheck)
    return () => document.removeEventListener('visibilitychange', recheck)
  }, [])

  // 開いたときと、データが変わったときに確認する：
  // ・削除から7日たったタスクを自動で消す。削除したタブは、中のタスクがすべて消えた時点で一緒に消す
  // ・時期が来た年間の項目（2か月先の月末まで）を日付順メモに入れる
  useEffect(() => {
    // 最新のデータが届く前（古いキャッシュのまま）に書き込むと、ほかの端末の新しい内容を消してしまう
    if (loading || !synced) return
    const now = Date.now()
    const keptTasks = tasks.filter((t) => !isExpired(t, now))
    const tagged = tagYearlyCopies(keptTasks)
    const withYearly = insertDueYearly(tagged ?? keptTasks, new Date(now))
    const nextTasks = withYearly ?? tagged ?? keptTasks
    const nextTabs = tabs.filter((tab) => !isDeleted(tab) || nextTasks.some((t) => t.tabId === tab.id))
    if (tagged || withYearly || nextTasks.length !== tasks.length || nextTabs.length !== tabs.length) {
      saveData({ tasks: nextTasks, tabs: nextTabs })
    }
    // saveData は毎回作り直される関数なので、データと loading・確認時刻の変化だけで確認する
  }, [tasks, tabs, loading, synced, checkedAt]) // eslint-disable-line react-hooks/exhaustive-deps

  const activeTasks = tasks.filter((t) => !isDeleted(t))
  const trashedTasks = tasks.filter(isDeleted)
  const trash = <TrashList tasks={trashedTasks} tabs={tabs} onRestore={restoreTask} onPurge={purgeTask} />

  const listHandlers = {
    onMove: moveTask,
    onEdit: editTask,
    onDelete: deleteTask,
    onChangeDeadline: changeTaskDeadline,
  }

  return (
    <main className="board">
      <header className="board-header">
        <h1>タスクメモ</h1>
        <ModeSwitch mode={mode} onChange={changeMode} />
        <SyncBar user={user} synced={synced} syncError={syncError} />
      </header>

      {loading ? (
        <p className="empty">読み込み中…</p>
      ) : mode === 'date' ? (
        <DateBoard
          tasks={activeTasks.filter((t) => !t.tabId && !isNote(t) && !isYearly(t))}
          trash={trash}
          trashCount={trashedTasks.length}
          onAdd={addDateTask}
          listHandlers={listHandlers}
        />
      ) : mode === 'note' ? (
        <NoteBoard
          notes={activeTasks.filter(isNote)}
          trash={trash}
          trashCount={trashedTasks.length}
          onAdd={addNote}
          onMove={moveTask}
          onEdit={editTask}
          onDelete={deleteTask}
        />
      ) : mode === 'yearly' ? (
        <YearlyBoard
          tasks={activeTasks.filter(isYearly)}
          trash={trash}
          trashCount={trashedTasks.length}
          onAdd={addYearlyTask}
          listHandlers={listHandlers}
        />
      ) : (
        <MemoBoard
          tabs={tabs.filter((t) => !isDeleted(t))}
          tasks={activeTasks.filter((t) => t.tabId)}
          trash={trash}
          trashCount={trashedTasks.length}
          onAddTask={addMemoTask}
          onAddTab={addTab}
          onRenameTab={renameTab}
          onDeleteTab={deleteTab}
          listHandlers={listHandlers}
        />
      )}
    </main>
  )
}

export default App
