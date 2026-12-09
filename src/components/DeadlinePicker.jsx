import { DEADLINES } from '../deadlines.js'

// 期限（S / 日付 / W / M / Y / F / ★確認）を1つ選ぶ欄。
// 選び直すたびに onChange({ deadline, dueDate }) を呼ぶ
function DeadlinePicker({ name, deadline, dueDate, onChange, autoFocus = false }) {
  return (
    <fieldset className="deadline-picker">
      <legend>期限</legend>
      {DEADLINES.map((d) => (
        <label key={d.id} className={`deadline-option deadline-${d.id}`}>
          <input
            type="radio"
            name={name}
            value={d.id}
            checked={deadline === d.id}
            onChange={() => onChange({ deadline: d.id, dueDate })}
            autoFocus={autoFocus && deadline === d.id}
          />
          <span className="mark">{d.mark}</span>
          {d.id === 'date' ? (
            <input
              type="date"
              value={dueDate}
              onChange={(e) => onChange({ deadline: 'date', dueDate: e.target.value })}
              onFocus={() => deadline !== 'date' && onChange({ deadline: 'date', dueDate })}
              aria-label="期限の日付"
            />
          ) : (
            d.label
          )}
        </label>
      ))}
    </fieldset>
  )
}

export default DeadlinePicker
