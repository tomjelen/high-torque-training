import { SOURCES } from '../data'

export default function SourcesList() {
  return (
    <section id="sources-list" className="scroll-mt-16 mt-10 pt-6 border-t border-neutral-300">
      <h2 className="text-xl font-normal text-neutral-900 mb-4">Sources</h2>
      <ol className="text-[13px] text-neutral-700 space-y-3 pl-5 list-decimal">
        {Object.values(SOURCES).map((s) => (
          <li key={s.key} className="leading-relaxed">
            <strong className="font-medium text-neutral-900">{s.shortName}</strong> — {s.fullCitation}{' '}
            {s.url && (
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="break-all text-accent hover:underline">
                {s.url}
              </a>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
