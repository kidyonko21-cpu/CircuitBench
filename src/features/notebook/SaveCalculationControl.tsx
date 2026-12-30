import { useEffect, useState } from 'react'
import { BookmarkPlus, CheckCircle2, FolderOpen } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  loadProjects,
  saveCalculationToProject,
  type CalculationValue,
} from './notebookStorage'

interface SaveCalculationControlProps {
  calculator: string
  title: string
  inputs: CalculationValue[]
  results: CalculationValue[]
  formula: string
  steps?: string[]
}

export default function SaveCalculationControl({
  calculator,
  title,
  inputs,
  results,
  formula,
  steps = [],
}: SaveCalculationControlProps) {
  const [projects, setProjects] = useState(() => loadProjects())
  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [message, setMessage] = useState('')
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    const refreshProjects = () => {
      const latestProjects = loadProjects()
      setProjects(latestProjects)
      setSelectedProjectId((current) =>
        latestProjects.some((project) => project.id === current)
          ? current
          : latestProjects[0]?.id ?? '',
      )
    }

    refreshProjects()
    window.addEventListener('circuitbench-notebook-updated', refreshProjects)
    window.addEventListener('storage', refreshProjects)

    return () => {
      window.removeEventListener('circuitbench-notebook-updated', refreshProjects)
      window.removeEventListener('storage', refreshProjects)
    }
  }, [])

  function handleSave() {
    if (!selectedProjectId) {
      setHasError(true)
      setMessage('Select a project before saving this calculation.')
      return
    }

    const saved = saveCalculationToProject(selectedProjectId, {
      calculator,
      title,
      inputs,
      results,
      formula,
      steps,
    })

    setHasError(!saved)
    setMessage(
      saved
        ? 'Calculation saved to your project notebook.'
        : 'The calculation could not be saved. Check your browser storage.',
    )
  }

  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 md:p-6">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
          <BookmarkPlus size={19} />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-bold text-white">Save calculation</h2>
          <p className="mt-1 text-xs leading-5 text-[var(--color-muted)]">
            Store these inputs, results, and formula in an existing notebook project.
          </p>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-[var(--color-border)] p-4">
          <p className="text-sm text-[var(--color-muted)]">
            Create a project in your notebook before saving calculations.
          </p>
          <Link
            to="/notebook"
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-accent)] hover:text-orange-400"
          >
            <FolderOpen size={15} />
            Open project notebook
          </Link>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <label className="min-w-0 flex-1">
            <span className="mb-2 block text-xs font-semibold text-[var(--color-muted)]">
              Destination project
            </span>
            <select
              value={selectedProjectId}
              onChange={(event) => {
                setSelectedProjectId(event.target.value)
                setMessage('')
              }}
              className="w-full rounded-lg border border-[var(--color-border)] bg-[#17191d] px-3 py-3 text-sm text-white outline-none focus:border-[var(--color-accent)]"
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.title.trim() || 'Untitled project'}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-accent)] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-600 sm:w-auto"
            >
              <BookmarkPlus size={16} />
              Save to project
            </button>
          </div>
        </div>
      )}

      {message && (
        <p
          role="status"
          className={`mt-3 flex items-center gap-2 text-xs ${hasError ? 'text-red-300' : 'text-emerald-300'}`}
        >
          {!hasError && <CheckCircle2 size={14} />}
          {message}
        </p>
      )}
    </section>
  )
}
