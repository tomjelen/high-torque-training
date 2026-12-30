import { useEffect, useState } from 'react'

// Drawn here in the browser, never by an outside service: the link holds the
// rider's log. The library loads only when a code is shown.
export default function QrCode({ text }: { text: string }) {
  const [svg, setSvg] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let current = true
    import('uqr')
      .then(({ renderSVG }) => renderSVG(text, { ecc: 'L', border: 2 }))
      .then(
        (drawn) => current && setSvg(drawn),
        () => current && setFailed(true),
      )
    return () => {
      current = false
    }
  }, [text])

  if (failed) return null
  return (
    <div className="mx-auto w-[230px] h-[230px]">
      {svg && (
        <img
          src={`data:image/svg+xml,${encodeURIComponent(svg)}`}
          alt="QR code of the link"
          width={230}
          height={230}
          className="block"
        />
      )}
    </div>
  )
}
