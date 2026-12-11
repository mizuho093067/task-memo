import { maxDayOf, PERIODS } from '../yearly.js'

// 年間の日にち（1〜31日 / 上旬 / 中旬 / 下旬）を1つ選ぶ欄。選び直すたびに onChange(day) を呼ぶ
function YearDayPicker({ name, month, day, onChange, autoFocus = false }) {
  const isNumber = typeof day === 'number'
  const days = Array.from({ length: maxDayOf(month) }, (_, i) => i + 1)

  return (
    <fieldset className="deadline-picker">
      <legend>日にち</legend>
      <label className="deadline-option deadline-yearly">
        {/* 日にちを選んでいるときの目印（枠の色）。選ぶのは右のリストで行う */}
        <input type="radio" name={name} checked={isNumber} readOnly tabIndex={-1} />
        <select
          value={isNumber ? day : ''}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="日にち"
          autoFocus={autoFocus && isNumber}
        >
          <option value="" disabled>
            日にち
          </option>
          {days.map((d) => (
            <option key={d} value={d}>
              {d}日
            </option>
          ))}
        </select>
      </label>
      {PERIODS.map((p) => (
        <label key={p.id} className="deadline-option deadline-yearly">
          <input
            type="radio"
            name={name}
            value={p.id}
            checked={day === p.id}
            onChange={() => onChange(p.id)}
            autoFocus={autoFocus && day === p.id}
          />
          {p.label}
        </label>
      ))}
    </fieldset>
  )
}

export default YearDayPicker
