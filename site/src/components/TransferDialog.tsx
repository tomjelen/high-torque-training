import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from 'react'

interface Props {
  title: string
  children: ReactNode
  // The buttons, just OK unless given. They sit in a <form method="dialog">, so a submit button
  // closes the pop-up by itself, just like Escape does.
  actions?: ReactNode
  // Called once the pop-up has closed, whichever way.
  onDismiss: () => void
}

// The pop-up shared by export and import: open for as long as it is mounted.
export default function TransferDialog({ title, children, actions = <SubmitButton>OK</SubmitButton>, onDismiss }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog || dialog.open) return
    dialog.showModal()
    // Not on the first control: on a phone that would scroll past the text.
    dialog.focus()
  }, [])

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-labelledby={titleId}
      onClose={onDismiss}
      className="m-auto w-[min(460px,calc(100vw-2rem))] rounded-sm border border-neutral-300 bg-white p-5 text-sm text-neutral-800 shadow-xl outline-none! backdrop:bg-neutral-900/40"
    >
      <h2 id={titleId} className="m-0 mb-3 text-base font-medium text-neutral-900">
        {title}
      </h2>
      <div className="flex flex-col gap-3">{children}</div>
      <form method="dialog" className="mt-4 flex flex-col sm:flex-row gap-2">
        {actions}
      </form>
    </dialog>
  )
}

export function SubmitButton(props: ComponentProps<'button'>) {
  return (
    <button
      type="submit"
      {...props}
      className="flex-1 min-h-11 sm:min-h-9 px-3 rounded-sm bg-accent hover:bg-accent-hover text-white font-medium cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-accent"
    />
  )
}
