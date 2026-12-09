import { getTaskMark } from '../deadlines.js'
import { daysLeft, TRASH_DAYS } from '../trash.js'

// 削除済みのタスクの一覧。新しく削除したものが上。元に戻す・完全に削除ができる
function TrashList({ tasks, onRestore, onPurge }) {
  if (tasks.length === 0) {
    return <p className="empty">削除したタスクはありません（削除から{TRASH_DAYS}日で自動的に消えます）</p>
  }

  const sorted = [...tasks].sort((a, b) => b.deletedAt - a.deletedAt)

  return (
    <ul className="task-list">
      {sorted.map((task) => {
        const mark = getTaskMark(task)
        return (
          <li key={task.id} className="task trashed">
            <div className="task-row">
              {mark && (
                <span className={`mark ${mark.className}`} title={mark.label}>
                  {mark.text}
                </span>
              )}
              <span className="title">
                {task.title}
                <small className="days-left">あと{daysLeft(task)}日で消えます</small>
              </span>
              <button type="button" className="restore" onClick={() => onRestore(task.id)}>
                元に戻す
              </button>
              <button
                type="button"
                className="purge"
                onClick={() => onPurge(task.id)}
                aria-label={`「${task.title}」を完全に削除`}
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
