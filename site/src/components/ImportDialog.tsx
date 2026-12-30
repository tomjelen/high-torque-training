import { useState } from 'react'
import TransferDialog, { OkButton } from './TransferDialog'
import { workoutById } from '../data'
import { planPosition } from '../utils/build-steps'
import { shortDate } from '../utils/tracker'
import { decodeTransfer, planImport, type Transfer } from '../utils/transfer'
import type { AppState } from '../types'

interface Props {
  // The import link in the address. Give a new link a new `key`.
  hash: string
  state: AppState
  onImport: (transfer: Transfer, includePlan: boolean) => void
  onDismiss: () => void
}

// Opened by an import link: what it would add here, and nothing changes until
// Import.
export default function ImportDialog({ hash, state, onImport, onDismiss }: Props) {
  // Worked out once, on opening: Import changes `state`, and the pop-up must
  // not turn into "Nothing to import" while it closes.
  const [{ transfer, plan }] = useState(() => {
    const transfer = decodeTransfer(hash)
    return { transfer, plan: transfer && planImport(state, transfer) }
  })
  const [includePlan, setIncludePlan] = useState(true)

  if (!transfer || !plan)
    return (
      <TransferDialog title="This link doesn't work" onDismiss={onDismiss} actions={<OkButton />}>
        <p className="m-0">
          It's incomplete or damaged, so nothing was imported. Export again on your other device and use the new link.
        </p>
      </TransferDialog>
    )

  const { progress, rides, unknownRides } = plan
  const skipped = unknownRides > 0 && (
    <p className="m-0">
      {unknownRides === 1
        ? '1 ride was skipped: its workout is no longer on this site.'
        : `${unknownRides} rides were skipped: their workouts are no longer on this site.`}
    </p>
  )

  if (!progress && rides.length === 0)
    return (
      <TransferDialog title="Nothing to import" onDismiss={onDismiss} actions={<OkButton />}>
        <p className="m-0">Everything in this link is already on this device.</p>
        {skipped}
        <p className="m-0 text-xs text-neutral-600">
          Moving it to another device? Open this tab there, or bookmark this page. The address stays until you click OK.
        </p>
      </TransferDialog>
    )

  return (
    <TransferDialog
      title="Import to this device?"
      onDismiss={onDismiss}
      actions={
        <>
          <button
            type="submit"
            disabled={rides.length === 0 && !includePlan}
            onClick={() => onImport(transfer, includePlan)}
            className="flex-1 min-h-11 sm:min-h-9 px-3 rounded-sm bg-accent hover:bg-accent-hover text-white font-medium cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-accent"
          >
            Import
          </button>
          <button
            type="submit"
            className="flex-1 min-h-11 sm:min-h-9 px-3 rounded-sm border border-neutral-300 text-neutral-800 hover:bg-neutral-50 cursor-pointer"
          >
            Cancel
          </button>
        </>
      }
    >
      {progress && (
        <label className="flex items-center gap-2 min-h-11 sm:min-h-0 cursor-pointer">
          <input
            type="checkbox"
            checked={includePlan}
            onChange={(e) => setIncludePlan(e.target.checked)}
            className="w-4 h-4 shrink-0 accent-accent cursor-pointer"
          />
          <span>
            <strong className="font-medium text-neutral-900">Plan:</strong> {planPosition(progress.from)} →{' '}
            {planPosition(progress.to)}
          </span>
        </label>
      )}
      {rides.length > 0 && (
        <div>
          <p className="m-0 mb-1">{rides.length === 1 ? '1 ride to add:' : `${rides.length} rides to add:`}</p>
          {/* About six rows, then it scrolls. */}
          <ul className="m-0 p-0 list-none max-h-37 overflow-y-auto border-y border-neutral-200">
            {rides.map((r) => (
              <li key={`${r.workoutId} ${r.date}`} className="flex gap-3 py-0.5">
                <span className="w-14 shrink-0 text-neutral-600">{shortDate(r.date)}</span>
                <span>{workoutById(r.workoutId)?.name}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {skipped}
      <p className="m-0 text-xs text-neutral-600">Rides already on this device are kept.</p>
    </TransferDialog>
  )
}
