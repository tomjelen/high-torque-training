import { useEffect, useRef, useState } from 'react'
import QrCode from './QrCode'
import TransferDialog from './TransferDialog'
import { MAX_RIDES } from '../utils/transfer'

// Easy to find among another device's tabs and in the bookmarks. The month is
// a word, since 11-12 reads two ways.
function exportTitle(now: Date): string {
  const date = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  return `High Torque Training — Export — ${date}, ${time}`
}

interface Props {
  // The page's address right now, with the progress in it.
  url: string
  someOmitted: boolean
  onDone: () => void
}

export default function ExportDialog({ url, someOmitted, onDone }: Props) {
  const linkRef = useRef<HTMLInputElement>(null)
  const [copied, setCopied] = useState(false)

  // The pop-up opens and closes just after the address has changed. Browsers
  // file a title under the current address, so each address keeps its own.
  useEffect(() => {
    const pageTitle = document.title
    document.title = exportTitle(new Date())
    return () => {
      document.title = pageTitle
    }
  }, [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      // No clipboard access: select it, ready to copy by hand.
      linkRef.current?.focus()
      linkRef.current?.select()
    }
  }

  return (
    <TransferDialog title="Export to another device" onDismiss={onDone}>
      <p className="m-0">
        <strong className="font-bold text-neutral-900">This page's address now holds your progress.</strong>
      </p>
      <p className="m-0">
        To import it on another device, open this tab there, or bookmark this page and open the bookmark there. You can
        also copy the link, or scan the code with your phone.
      </p>
      <QrCode text={url} />
      <div className="flex gap-2">
        <input
          ref={linkRef}
          readOnly
          value={url}
          aria-label="Export link"
          className="flex-1 min-w-0 min-h-11 sm:min-h-9 px-2 rounded-sm border border-neutral-300 bg-neutral-50 text-neutral-700"
        />
        <button
          type="button"
          onClick={copy}
          className="min-h-11 sm:min-h-9 px-3 rounded-sm border border-neutral-300 text-neutral-800 hover:bg-neutral-50 whitespace-nowrap cursor-pointer"
        >
          {copied ? 'Copied ✓' : 'Copy link'}
        </button>
        <span role="status" className="sr-only">
          {copied && 'Link copied'}
        </span>
      </div>
      <p className="m-0 text-xs text-neutral-600">
        Anyone with the link can read it. It's a copy from right now, so export again after new rides.
        {someOmitted && ` Only your latest ${MAX_RIDES} rides are included.`}
      </p>
    </TransferDialog>
  )
}
