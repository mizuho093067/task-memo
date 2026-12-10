// 「日付順メモ」と「個別メモ」の切り替え
const MODES = [
  { id: 'date', label: '日付順' },
  { id: 'memo', label: '個別' },
]

function ModeSwitch({ mode, onChange }) {
  return (
    <div className="mode-switch" role="tablist" aria-label="メモの種類">
      {MODES.map((m) => (
        <button
          key={m.id}
          type="button"
          role="tab"
          aria-selected={mode === m.id}
          className="mode-button"
          onClick={() => onChange(m.id)}
        >
          {m.label}
        </button>
      ))}
    </div>
  )
}

export default ModeSwitch
