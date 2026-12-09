import { useState } from 'react'
import { ALL_WORKOUTS } from '../data'

// Stable served path + a ?v=<date> cache-bust token so an updated zip is never
// shadowed by a stale browser/CDN copy. The saved filename (download attr) still
// carries the date so re-downloads don't collide in the user's Downloads folder.
const ZIP_HREF = `/workouts/high-torque-workouts.zip?v=${__ZWO_WORKOUTS_LAST_UPDATED__}`
const ZIP_DOWNLOAD_NAME = `high-torque-workouts-${__ZWO_WORKOUTS_LAST_UPDATED__}.zip`

interface Props {
  // Full: the steps open, for a first visit on a computer. Compact: one row.
  mode: 'full' | 'compact'
  // The workouts changed since this device last downloaded the zip.
  updated: boolean
  downloaded: boolean
  onDownload: () => void
}

function ZipButton({ onDownload, small }: { onDownload: () => void; small?: boolean }) {
  return (
    <a
      href={ZIP_HREF}
      download={ZIP_DOWNLOAD_NAME}
      onClick={onDownload}
      className={`inline-flex items-center rounded-sm no-underline ${
        small
          ? 'min-h-9 px-3 border border-neutral-300 text-accent hover:bg-neutral-50 text-sm'
          : 'min-h-10 px-4 bg-accent hover:bg-accent-hover text-white font-medium'
      }`}
    >
      ⤓ {small ? 'Zip' : 'Download all workouts (.zip)'}
    </a>
  )
}

function Steps({ onDownload }: { onDownload: () => void }) {
  return (
    <>
      <p className="m-0 px-4 pt-3 text-sm text-neutral-600">
        Sorry, this part is manual: there's no way for this site to put workouts straight into your Zwift, so you copy
        the files in yourself, once.
      </p>
      <div className="md:grid md:grid-cols-2 text-sm">
        <ol className="m-0 px-4 py-3 pl-9 space-y-2 list-decimal text-neutral-800 md:border-r border-neutral-200">
          <li>
            Download all {ALL_WORKOUTS.length} workouts as one zip.
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <ZipButton onDownload={onDownload} />
              <span className="text-xs text-neutral-500">{ALL_WORKOUTS.length} .zwo files · 2 folders</span>
            </div>
          </li>
          <li>
            Unzip it. It contains two folders, High Torque - Adaptation and High Torque - Library. Copy both into your Zwift
            workout folder (right).
          </li>
          <li>Restart Zwift. The folders appear under Custom Workouts in the workout selection screen.</li>
          <li className="text-neutral-600">Each workout can also be downloaded on its own wherever it appears (⤓ .zwo).</li>
        </ol>
        <div className="px-4 py-3 border-t md:border-t-0 border-neutral-200">
          <table className="w-full text-sm border-collapse">
            <tbody>
              <tr className="border-b border-neutral-200">
                <th scope="row" className="py-1.5 pr-3 text-left font-normal text-neutral-500 align-top">Windows</th>
                <td className="py-1.5"><code className="text-xs break-all">%localAppData%\Zwift\Workouts\[your_user_id]\</code></td>
              </tr>
              <tr className="border-b border-neutral-200">
                <th scope="row" className="py-1.5 pr-3 text-left font-normal text-neutral-500 align-top">macOS</th>
                <td className="py-1.5"><code className="text-xs break-all">~/Documents/Zwift/Workouts/[your_user_id]/</code></td>
              </tr>
              <tr className="border-b border-neutral-200">
                <th scope="row" className="py-1.5 pr-3 text-left font-normal text-neutral-500 align-top whitespace-nowrap">iOS / Android</th>
                <td className="py-1.5 text-neutral-800">Not supported for custom workouts: use a PC or Mac.</td>
              </tr>
            </tbody>
          </table>
          <p className="m-0 mt-2 text-xs text-neutral-600">
            All power targets are a fraction of your FTP (e.g. <code>0.88</code> = 88% FTP). Keep your FTP up to date in
            Zwift for accurate targets.
          </p>
        </div>
      </div>
    </>
  )
}

// Getting the files into Zwift: done once, at a computer.
export default function InstallPanel({ mode, updated, downloaded, onDownload }: Props) {
  const [open, setOpen] = useState(false)

  if (mode === 'full') {
    return (
      <section aria-labelledby="install-heading" className="border border-neutral-300 rounded-sm mb-5 bg-white">
        <div className="flex items-baseline justify-between gap-4 px-4 py-2.5 bg-neutral-100 border-b border-neutral-300">
          <h2 id="install-heading" className="m-0 text-base font-medium text-neutral-900">
            Get the workouts into Zwift
          </h2>
          <span className="text-xs text-neutral-600">once, at a computer</span>
        </div>
        <Steps onDownload={onDownload} />
      </section>
    )
  }

  let status = 'not downloaded on this device yet'
  if (downloaded) status = 'downloaded on this device'
  return (
    <section aria-label="Workout files" className={`border rounded-sm mb-5 ${updated ? 'border-amber-400 bg-amber-50' : 'border-neutral-300 bg-white'}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2">
        <p className="m-0 text-sm">
          <span className="font-medium text-neutral-900">Workout files</span>{' '}
          {updated ? (
            <span className="text-amber-800">· updated since your download: download the zip again</span>
          ) : (
            <span className="text-neutral-600">· {status}</span>
          )}
        </p>
        <span className="flex items-center gap-3">
          {/* Installing is a desktop job (site/CLAUDE.md): no zip button on phones. */}
          <span className="hidden md:inline">
            <ZipButton onDownload={onDownload} small />
          </span>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="min-h-11 sm:min-h-0 text-sm text-accent hover:underline cursor-pointer"
          >
            How to install {open ? '▴' : '▾'}
          </button>
        </span>
      </div>
      {open && (
        <div className="border-t border-neutral-200">
          <Steps onDownload={onDownload} />
        </div>
      )}
    </section>
  )
}
