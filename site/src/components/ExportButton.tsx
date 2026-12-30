// Opens the export pop-up. Sits by the plan table and in the log's header;
// "import" is in the name because that is where riders will look for it.
export default function ExportButton({ onExport }: { onExport: () => void }) {
  return (
    <button
      type="button"
      onClick={onExport}
      className="min-h-11 sm:min-h-0 text-sm text-accent hover:underline whitespace-nowrap cursor-pointer"
    >
      Import / export
    </button>
  )
}
