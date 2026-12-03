import { useEffect, useId, useRef, useState } from 'react'
import { douyinWorkLink } from '../../shared/work-link'
import { call } from './api'

export function WorkLinksDialog({ workIds, close }: { workIds: string[]; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useId()
  const [status, setStatus] = useState<'idle' | 'copying' | 'copied' | 'error'>('idle')
  const links = workIds.map(douyinWorkLink).join('\n')

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  const copy = async () => {
    setStatus('copying')
    try {
      await call(window.mylike.invoke('copyWorkLinks', { workIds }))
      setStatus('copied')
    } catch {
      setStatus('error')
    }
  }

  return (
    <dialog ref={dialog} className="modal confirm-dialog" aria-labelledby={heading} onClose={close}>
      <h2 id={heading}>批量分享作品链接</h2>
      <p>已选 {workIds.length} 条，每行一个链接。</p>
      <textarea
        aria-label="抖音作品链接"
        value={links}
        readOnly
        rows={Math.min(12, Math.max(4, workIds.length))}
        onFocus={(event) => event.currentTarget.select()}
        className="work-links-text"
      />
      {status === 'error' && <p role="alert">复制失败，可以选中链接手动复制。</p>}
      <div className="panel-actions">
        <button type="button" onClick={() => dialog.current?.close()}>
          关闭
        </button>
        <button type="button" className="primary" onClick={() => void copy()} disabled={status === 'copying'}>
          {status === 'copied' ? '已复制' : '复制全部链接'}
        </button>
      </div>
    </dialog>
  )
}
