import { useState, useEffect, useRef } from 'react'

export default function PrivacyPopover() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open])

  return (
    // On phones the note hangs from the row around the button (relative, in
    // SessionLog): from the button itself it would run off the screen.
    <div ref={ref} className="md:relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-9 h-9 sm:w-6 sm:h-6 rounded-full border border-neutral-400 text-neutral-600 hover:text-neutral-900 hover:border-neutral-600 flex items-center justify-center cursor-pointer"
        aria-label="Privacy info"
      >
        {/* Drawn, not typed: a text "?" sits off-centre in some browsers'
            fonts (Tom's Firefox). The path is geometrically centred. */}
        <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-3.5 sm:h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8.5 8.5a3.5 3.5 0 1 1 4.9 3.2c-.9.4-1.4 1.1-1.4 2v.8" />
          <circle cx="12" cy="18.5" r="0.6" fill="currentColor" />
        </svg>
      </button>
      {open && (
        <div className="absolute left-0 md:left-auto md:right-0 top-full mt-2 w-72 max-w-[calc(100vw-2rem)] bg-white border border-neutral-300 rounded-sm p-4 shadow-xl z-20 text-sm text-neutral-800 space-y-3">
          <p>
            Your place in the plan and your session log live in <strong className="text-neutral-900">this browser only</strong>.
            No account, no server — I don't want to run (or pay for) a backend, and nobody should
            need to identify themselves to use this site.
          </p>
          <p className="text-neutral-600">
            Using more than one device? Click Import / export to carry your progress across with a link or a QR code.
          </p>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="min-h-11 sm:min-h-0 text-xs text-accent hover:underline cursor-pointer"
          >
            Close
          </button>
        </div>
      )}
    </div>
  )
}
