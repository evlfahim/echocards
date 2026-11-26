import { useRef, useState } from 'react'
import { exportArchive, importArchive, loadState, type StorageLike } from '../engine'

interface ArchivePanelProps {
  storage: StorageLike
  onImported?: () => void
}

export default function ArchivePanel({ storage, onImported }: ArchivePanelProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<{ kind: 'ok' | 'error'; message: string } | null>(null)
  const count = loadState(storage).results.length

  const handleExport = () => {
    const archive = exportArchive(storage)
    const blob = new Blob([JSON.stringify(archive, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `echocards-archive-${new Date(archive.exportedAt).toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    setStatus({ kind: 'ok', message: `Exported ${archive.results.length} round${archive.results.length === 1 ? '' : 's'}.` })
  }

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      const { added } = importArchive(storage, parsed)
      setStatus({ kind: 'ok', message: `Imported ${added} new round${added === 1 ? '' : 's'}.` })
      onImported?.()
    } catch (err) {
      setStatus({ kind: 'error', message: err instanceof Error ? err.message : 'Import failed' })
    }
  }

  return (
    <section className="glass archive-panel" aria-label="Decision archive export and import">
      <div className="archive-head">
        <h2 className="archive-title">Decision archive</h2>
        <span className="archive-count">{count} round{count === 1 ? '' : 's'} stored</span>
      </div>
      <div className="archive-actions">
        <button type="button" className="archive-btn" onClick={handleExport} disabled={count === 0}>
          Export JSON
        </button>
        <button type="button" className="archive-btn" onClick={() => fileRef.current?.click()}>
          Import JSON
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="archive-file-input"
          aria-label="Import archive file"
          onChange={handleImportFile}
        />
      </div>
      {status && (
        <p className={`archive-status ${status.kind === 'error' ? 'is-error' : 'is-ok'}`} role="status" aria-live="polite">
          {status.message}
        </p>
      )}
    </section>
  )
}
