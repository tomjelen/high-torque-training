import { useState } from 'react'
import TrackerLogEntry from './TrackerLogEntry'

export interface AnnotatedEntry {
  id: string
  name: string
  // Same or next day as the previous (older) session (see isTooClose): this
  // session came too soon. `warning` is the visible text for it.
  tooClose: boolean
  warning: string | null
  dateLabel: string
  isoDate: string // YYYY-MM-DD
  gap: number
  isFirst: boolean
}

const INITIAL_SHOW = 3

interface Props {
  entries: AnnotatedEntry[]
  onDeleteEntry: (id: string) => void
  onSetEntryDate: (id: string, isoDate: string) => void
}

export default function TrackerLog({ entries, onDeleteEntry, onSetEntryDate }: Props) {
  const [showAll, setShowAll] = useState(false)

  const visible = showAll ? entries : entries.slice(0, INITIAL_SHOW)
  const hasMore = entries.length > INITIAL_SHOW

  return (
    <section aria-label="Session tracker log">
      <p className="text-xs text-neutral-500 mb-2 m-0">
        Entries
      </p>
      {entries.length === 0 ? (
        <p className="text-neutral-500 text-xs m-0">No sessions logged yet.</p>
      ) : (
        <>
          <ul className="sm:space-y-2 m-0 p-0 list-none">
            {visible.map((entry) => (
              <TrackerLogEntry
                key={entry.id}
                entry={entry}
                onDelete={onDeleteEntry}
                onSetDate={onSetEntryDate}
              />
            ))}
          </ul>
          {hasMore && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="mt-3 min-h-11 sm:min-h-0 text-xs text-accent hover:underline cursor-pointer"
            >
              {showAll ? '↑ show fewer' : `view full log → (${entries.length})`}
            </button>
          )}
        </>
      )}
    </section>
  )
}
