// 個別メモの表示中のタブに対する操作（名前の変更・削除）
function TabMenu({ tabName, onRename, onDelete, onClose }) {
  return (
    <div className="tab-menu" role="menu" aria-label={`タブ「${tabName}」の操作`}>
      <span className="tab-menu-name">「{tabName}」</span>
      <button type="button" role="menuitem" onClick={onRename}>
        名前を変更
      </button>
      <button type="button" role="menuitem" className="danger" onClick={onDelete}>
        タブを削除
      </button>
      <button type="button" role="menuitem" className="tab-menu-close" onClick={onClose} aria-label="閉じる">
        ✕
      </button>
    </div>
  )
}

export default TabMenu
