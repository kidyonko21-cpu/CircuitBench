
import { useEffect, useMemo, useState } from 'react'
import {
  BookOpen,
  Clock3,
  FileText,
  FolderKanban,
  Plus,
  Search,
  Trash2,
  Calculator,
} from 'lucide-react'

import {
  deleteCalculationFromProject,
  loadProjects,
  saveProjects,
  type NotebookProject,
  type ProjectStatus,
} from './notebookStorage'

function createProject(): NotebookProject {
  const now = new Date().toISOString()

  return {
    id: crypto.randomUUID(),
    title: 'Untitled project',
    description: '',
    notes: '',
    status: 'Planning',
    createdAt: now,
    updatedAt: now,
    calculations: [],
  }
}

function formatDate(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Unknown date'

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function ProjectNotebook() {
  const [projects, setProjects] = useState<NotebookProject[]>(loadProjects)
  const [activeProjectId, setActiveProjectId] = useState<string | null>(
    null,
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [storageError, setStorageError] = useState(false)

  useEffect(() => {
    const refreshProjects = () => setProjects(loadProjects())
    window.addEventListener('circuitbench-notebook-updated', refreshProjects)
    window.addEventListener('storage', refreshProjects)

    return () => {
      window.removeEventListener('circuitbench-notebook-updated', refreshProjects)
      window.removeEventListener('storage', refreshProjects)
    }
  }, [])

  const activeProject = projects.find(
    (project) => project.id === activeProjectId,
  )

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    if (!query) return projects

    return projects.filter(
      (project) =>
        project.title.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query) ||
        project.notes.toLowerCase().includes(query),
    )
  }, [projects, searchQuery])

  function handleCreateProject() {
    const project = createProject()
    const updatedProjects = [project, ...projects]

    setProjects(updatedProjects)
    setActiveProjectId(project.id)
    setStorageError(!saveProjects(updatedProjects))
  }

  function handleUpdateProject(
    updates: Partial<
      Pick<
        NotebookProject,
        'title' | 'description' | 'notes' | 'status'
      >
    >,
  ) {
    if (!activeProjectId) return

    const updatedProjects = projects.map((project) =>
      project.id === activeProjectId
        ? {
            ...project,
            ...updates,
            updatedAt: new Date().toISOString(),
          }
        : project,
    )

    setProjects(updatedProjects)
    setStorageError(!saveProjects(updatedProjects))
  }

  function handleDeleteCalculation(calculationId: string) {
    if (!activeProjectId) return

    const saved = deleteCalculationFromProject(activeProjectId, calculationId)
    const updatedProjects = loadProjects()
    setProjects(updatedProjects)
    setStorageError(!saved)
  }

  function handleDeleteProject(projectId: string) {
    const confirmed = window.confirm(
      'Delete this project and all of its notes? This cannot be undone.',
    )

    if (!confirmed) return

    const remaining = projects.filter(
      (project) => project.id !== projectId,
    )

    setProjects(remaining)
    setStorageError(!saveProjects(remaining))

    if (activeProjectId === projectId) {
      setActiveProjectId(remaining[0]?.id ?? null)
    }
  }

  const statusStyles: Record<ProjectStatus, string> = {
    Planning:
      'border-blue-400/20 bg-blue-400/10 text-blue-300',
    'In progress':
      'border-orange-400/20 bg-orange-400/10 text-orange-300',
    Completed:
      'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',
  }

  return (
    <div className="space-y-7">
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-accent)]">
            Engineering workspace
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
            Project notebook
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-7 text-[var(--color-muted)]">
            Document your electronics projects, record experiments,
            and keep important engineering decisions organized.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreateProject}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--color-accent)] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
        >
          <Plus size={17} />
          New project
        </button>
      </section>

      {storageError && (
        <div
          role="alert"
          className="rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300"
        >
          Your browser could not save the notebook. Your latest changes
          may not persist after leaving or refreshing this page.
          Check your browser storage settings.
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          <div className="border-b border-[var(--color-border)] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderKanban
                  size={17}
                  className="text-[var(--color-accent)]"
                />
                <h2 className="text-sm font-bold text-white">
                  Your projects
                </h2>
              </div>

              <span className="rounded-md border border-[var(--color-border)] px-2 py-1 text-[10px] font-semibold text-[var(--color-muted)]">
                {projects.length}
              </span>
            </div>

            <div className="relative mt-4">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)]"
              />

              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search projects..."
                aria-label="Search projects"
                className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-sidebar)] py-2.5 pl-9 pr-3 text-xs text-white outline-none transition-colors placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
              />
            </div>
          </div>

          <div className="max-h-[620px] space-y-2 overflow-y-auto p-3">
            {filteredProjects.length === 0 ? (
              <div className="px-3 py-10 text-center">
                <BookOpen
                  size={25}
                  className="mx-auto text-[var(--color-muted)]"
                />

                <p className="mt-3 text-sm font-semibold text-white">
                  {projects.length === 0
                    ? 'No projects yet'
                    : 'No matching projects'}
                </p>

                <p className="mt-1 text-xs leading-5 text-[var(--color-muted)]">
                  {projects.length === 0
                    ? 'Create a project to start documenting your work.'
                    : 'Try a different search term.'}
                </p>
              </div>
            ) : (
              filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className={`group rounded-lg border transition-colors ${
                    activeProjectId === project.id
                      ? 'border-[var(--color-accent)]/50 bg-[var(--color-accent-soft)]'
                      : 'border-transparent hover:border-[var(--color-border)] hover:bg-white/[0.03]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveProjectId(project.id)}
                    className="w-full p-3 text-left"
                    aria-pressed={activeProjectId === project.id}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-white">
                        {project.title || 'Untitled project'}
                      </span>

                      <span
                        className={`shrink-0 rounded border px-1.5 py-0.5 text-[9px] font-bold ${
                          statusStyles[project.status]
                        }`}
                      >
                        {project.status}
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-[var(--color-muted)]">
                      {project.description || 'No description added.'}
                    </p>

                    <p className="mt-3 flex items-center gap-1.5 text-[10px] text-[var(--color-muted)]">
                      <Clock3 size={11} />
                      Updated {formatDate(project.updatedAt)}
                    </p>
                  </button>

                  <div className="flex justify-end px-3 pb-2">
                    <button
                      type="button"
                      onClick={() => handleDeleteProject(project.id)}
                      aria-label={`Delete ${project.title || 'untitled project'}`}
                      title="Delete project"
                      className="rounded-md p-1.5 text-[var(--color-muted)] opacity-100 transition-colors hover:bg-red-400/10 hover:text-red-300 sm:opacity-0 sm:group-hover:opacity-100"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>

        <main className="min-w-0">
          {activeProject ? (
            <section className="space-y-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 md:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-5">
                <div className="flex items-center gap-2">
                  <FileText
                    size={17}
                    className="text-[var(--color-accent)]"
                  />
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
                    Project editor
                  </span>
                </div>

                <span className="text-[10px] text-[var(--color-muted)]">
                  Created {formatDate(activeProject.createdAt)}
                </span>
              </div>

              <div>
                <label
                  htmlFor="project-title"
                  className="mb-2 block text-xs font-semibold text-[var(--color-muted)]"
                >
                  Project name
                </label>

                <input
                  id="project-title"
                  type="text"
                  maxLength={100}
                  value={activeProject.title}
                  onChange={(event) =>
                    handleUpdateProject({ title: event.target.value })
                  }
                  placeholder="Give your project a name..."
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-sidebar)] px-4 py-3 text-lg font-bold text-white outline-none transition-colors placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
                />
              </div>

              <div>
                <label
                  htmlFor="project-status"
                  className="mb-2 block text-xs font-semibold text-[var(--color-muted)]"
                >
                  Project status
                </label>

                <select
                  id="project-status"
                  value={activeProject.status}
                  onChange={(event) =>
                    handleUpdateProject({
                      status: event.target.value as ProjectStatus,
                    })
                  }
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-sidebar)] px-3 py-3 text-sm text-white outline-none focus:border-[var(--color-accent)] sm:max-w-xs"
                >
                  <option value="Planning">Planning</option>
                  <option value="In progress">In progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="project-description"
                  className="mb-2 block text-xs font-semibold text-[var(--color-muted)]"
                >
                  Project overview
                </label>

                <textarea
                  id="project-description"
                  rows={3}
                  maxLength={1000}
                  value={activeProject.description}
                  onChange={(event) =>
                    handleUpdateProject({
                      description: event.target.value,
                    })
                  }
                  placeholder="What are you building? What should this project accomplish?"
                  className="w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-sidebar)] px-4 py-3 text-sm leading-6 text-white outline-none transition-colors placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
                />
              </div>

              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="project-notes"
                    className="text-xs font-semibold text-[var(--color-muted)]"
                  >
                    Engineering notes
                  </label>

                  <span className="text-[10px] text-[var(--color-muted)]">
                    {activeProject.notes.length.toLocaleString()} characters
                  </span>
                </div>

                <textarea
                  id="project-notes"
                  rows={16}
                  value={activeProject.notes}
                  onChange={(event) =>
                    handleUpdateProject({ notes: event.target.value })
                  }
                  placeholder={`Record your engineering work here...

Ideas and design decisions
Circuit calculations
Components and specifications
Experiments and observations
Problems encountered
Next steps`}
                  className="w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-sidebar)] px-4 py-4 text-sm leading-7 text-white outline-none transition-colors placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
                />
              </div>

              <section className="space-y-3 border-t border-[var(--color-border)] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Calculator size={16} className="text-[var(--color-accent)]" />
                    <h2 className="text-sm font-bold text-white">Saved calculations</h2>
                  </div>
                  <span className="text-[10px] text-[var(--color-muted)]">
                    {activeProject.calculations.length} saved
                  </span>
                </div>

                {activeProject.calculations.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-[var(--color-border)] p-4 text-xs leading-5 text-[var(--color-muted)]">
                    No calculations saved to this project yet. Use a calculator's Save to project control to keep its inputs, results, and formula here.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {activeProject.calculations.map((calculation) => (
                      <article
                        key={calculation.id}
                        className="rounded-lg border border-[var(--color-border)] bg-[#17191d]/50 p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-white">
                              {calculation.title}
                            </p>
                            <p className="mt-1 text-[10px] text-[var(--color-muted)]">
                              {calculation.calculator} · {formatDate(calculation.createdAt)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteCalculation(calculation.id)}
                            aria-label={`Delete ${calculation.title}`}
                            className="rounded-md p-1.5 text-[var(--color-muted)] transition-colors hover:bg-red-400/10 hover:text-red-300"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                          <div>
                            <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted)]">
                              Inputs
                            </h3>
                            <dl className="mt-2 space-y-1.5">
                              {calculation.inputs.map((item, index) => (
                                <div key={`${item.label}-${index}`} className="flex justify-between gap-3 text-xs">
                                  <dt className="text-[var(--color-muted)]">{item.label}</dt>
                                  <dd className="text-right font-medium text-white">{item.value}</dd>
                                </div>
                              ))}
                            </dl>
                          </div>
                          <div>
                            <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted)]">
                              Results
                            </h3>
                            <dl className="mt-2 space-y-1.5">
                              {calculation.results.map((item, index) => (
                                <div key={`${item.label}-${index}`} className="flex justify-between gap-3 text-xs">
                                  <dt className="text-[var(--color-muted)]">{item.label}</dt>
                                  <dd className="text-right font-medium text-white">{item.value}</dd>
                                </div>
                              ))}
                            </dl>
                          </div>
                        </div>

                        <div className="mt-4 border-t border-[var(--color-border)] pt-3">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted)]">Formula</p>
                          <p className="mt-1 break-words font-mono text-xs text-white">{calculation.formula}</p>
                          {calculation.steps.length > 0 && (
                            <ol className="mt-2 list-inside list-decimal space-y-1 text-xs leading-5 text-[var(--color-muted)]">
                              {calculation.steps.map((step, index) => (
                                <li key={`${calculation.id}-step-${index}`}>{step}</li>
                              ))}
                            </ol>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
                <p className="flex items-center gap-2 text-xs text-[var(--color-muted)]">
                  <Clock3 size={13} />
                  Last edited {formatDate(activeProject.updatedAt)}
                </p>

                <span className="text-xs font-semibold text-emerald-400">
                  Saved automatically
                </span>
              </div>
            </section>
          ) : (
            <section className="flex min-h-[480px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--color-accent)]/20 bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                <BookOpen size={25} />
              </div>

              <h2 className="mt-5 text-lg font-bold text-white">
                Your engineering notes start here
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--color-muted)]">
                Create a project to document your circuit designs,
                calculations, experiments, and engineering progress.
              </p>

              <button
                type="button"
                onClick={handleCreateProject}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[var(--color-accent)] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
              >
                <Plus size={16} />
                Create your first project
              </button>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}
