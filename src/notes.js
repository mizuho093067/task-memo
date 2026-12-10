// メモ（長い文章も書ける）。タスクと同じ一覧に type: 'note' として入れ、本文は title に持つ

export const NOTE_TYPE = 'note'

export const isNote = (task) => task.type === NOTE_TYPE

// 一覧に出す最初の1行（空行は飛ばす）
export const firstLine = (text) => text.split('\n').find((line) => line.trim() !== '')?.trim() ?? ''

// 2行目以降があるか（一覧では隠れる部分があるか）
export const hasMoreLines = (text) => text.trim().split('\n').length > 1
