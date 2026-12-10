import { getTaskMark } from '../deadlines.js'
import { firstLine, isNote } from '../notes.js'
import { daysLeft, TRASH_DAYS } from '../trash.js'

// 削除済みのタスクの一覧（日付順メモと個別メモで共通）。新しく削除したものが上。元に戻す・完全に削除ができる。
// 個別メモのタスクには期限のマークの代わりにタブ名を、メモには「メモ」と最初の1行を出す
function TrashList({ tasks, tabs, onRestore, onPurge }) {
  if (tasks.length === 0) {
    return <p className="empty">削除したタスクはありません（削除から{TRASH_DAYS}日で自動的に消えます）</p>
  }

  const sorted = [...tasks].sort((a, b) => b.deletedAt - a.deletedAt)

  return (
    <ul className="task-list">
      {sorted.map((task) => {
        const note = isNote(task)
        const mark = task.tabId || note ? null : getTaskMark(task)
        const tab = task.tabId ? tabs.find((t) => t.id === task.tabId) : null
        return (
          <li key={task.id} className="task trashed">
            <div className="task-row">
              {task.tabId && <span className="tab-chip">{tab?.name ?? '個別'}</span>}
              {note && <span className="tab-chip note-chip">メモ</span>}
              {mark && (
                <span className={`mark ${mark.className}`} title={mark.label}>
                  {mark.text}
                </span>
              )}
              <span className="title">
                {note ? <span className="note-summary">{firstLine(task.title)}</span> : task.title}
                <small className="days-left">あと{daysLeft(task)}日で消えます</small>
              </span>
              <button type="button" className="restore" onClick={() => onRestore(task.id)}>
                元に戻す
              </button>
              <button
                type="button"
                className="purge"
                onClick={() => onPurge(task.id)}
                aria-label={`「${note ? firstLine(task.title) : task.title}」を完全に削除`}
                title="完全に削除"
              >
                ✕
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export default TrashList
