import { useCallback, useRef, useState } from 'react'

// 横スワイプでページを切り替える入れ物（.columns）用のフック。
// 返す ref と onScroll を入れ物に付けると、表示中のページ番号 page が分かり、showPage(番号) でそのページへ移れる
export function usePager() {
  const ref = useRef(null)
  const [page, setPage] = useState(0)

  const onScroll = (e) => {
    const { scrollLeft, clientWidth } = e.currentTarget
    setPage(Math.round(scrollLeft / clientWidth))
  }

  const showPage = useCallback((index, behavior = 'smooth') => {
    const pager = ref.current
    if (pager) pager.scrollTo({ left: index * pager.clientWidth, behavior })
  }, [])

  return { ref, page, onScroll, showPage }
}
