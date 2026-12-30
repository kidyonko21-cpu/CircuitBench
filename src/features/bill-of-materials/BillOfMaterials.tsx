import { useEffect, useMemo, useState } from 'react'
import {
  ClipboardList,
  Plus,
  Trash2,
  Pencil,
  X,
  Check,
  Link2,
  Unlink,
} from 'lucide-react'
import {
  loadProjects as loadNotebookProjects,
  type NotebookProject,
} from '../notebook/notebookStorage'
import {
  findBOMProjectForNotebookProject,
  linkBOMProjectToNotebookProject,
  loadBOMProjects,
  saveBOMProjects,
  type BOMItem,
  type BOMProject,
} from './bomStorage'

export default function BillOfMaterials() {
  const [projects, setProjects] = useState<BOMProject[]>(loadBOMProjects)
  const [notebookProjects, setNotebookProjects] = useState<NotebookProject[]>(
    loadNotebookProjects,
  )
  const [activeProjectId, setActiveProjectId] = useState('')
  const [newListNotebookProjectId, setNewListNotebookProjectId] = useState('')
  const [linkSelection, setLinkSelection] = useState('')
  const [itemName, setItemName] = useState('')
  const [category, setCategory] = useState('Resistor')
  const [quantity, setQuantity] = useState('1')
  const [notes, setNotes] = useState('')
  const [editingItemId, setEditingItemId] = useState<string | null>(null)
  const [storageError, setStorageError] = useState(false)
  const [linkError, setLinkError] = useState('')

  useEffect(() => {
    const refreshData = () => {
      setProjects(loadBOMProjects())
      setNotebookProjects(loadNotebookProjects())
    }

    window.addEventListener('circuitbench-bom-updated', refreshData)
    window.addEventListener('circuitbench-notebook-updated', refreshData)
    window.addEventListener('storage', refreshData)

    return () => {
      window.removeEventListener('circuitbench-bom-updated', refreshData)
      window.removeEventListener('circuitbench-notebook-updated', refreshData)
      window.removeEventListener('storage', refreshData)
    }
  }, [])

  const activeProject = projects.find(
    (project) => project.id === activeProjectId,
  )

  const linkedNotebookProject = activeProject?.notebookProjectId
    ? notebookProjects.find(
        (project) => project.id === activeProject.notebookProjectId,
      )
    : undefined

  const existingListForSelectedProject = useMemo(() => {
    if (!newListNotebookProjectId) return undefined
    return findBOMProjectForNotebookProject(
      newListNotebookProjectId,
      projects,
    )
  }, [newListNotebookProjectId, projects])

  function persistProjects(updated: BOMProject[]) {
    const saved = saveBOMProjects(updated)
    setStorageError(!saved)
    if (saved) setProjects(updated)
  }

  function createOrOpenProjectList() {
    if (!newListNotebookProjectId) return

    const notebookProject = notebookProjects.find(
      (project) => project.id === newListNotebookProjectId,
    )
    if (!notebookProject) return

    const existingProject = findBOMProjectForNotebookProject(
      notebookProject.id,
      projects,
    )

    if (existingProject) {
      setActiveProjectId(existingProject.id)
      setLinkSelection(existingProject.notebookProjectId ?? '')
      resetItemForm()
      return
    }

    const project: BOMProject = {
      id: crypto.randomUUID(),
      name: notebookProject.title,
      notebookProjectId: notebookProject.id,
      items: [],
    }

    const updated = [...projects, project]
    if (saveBOMProjects(updated)) {
      setProjects(updated)
      setActiveProjectId(project.id)
      setLinkSelection(notebookProject.id)
      setStorageError(false)
      resetItemForm()
    } else {
      setStorageError(true)
    }
  }

  function deleteProject(id: string) {
    const updated = projects.filter((project) => project.id !== id)
    persistProjects(updated)

    if (activeProjectId === id) {
      setActiveProjectId('')
      setLinkSelection('')
      resetItemForm()
    }
  }

  function resetItemForm() {
    setItemName('')
    setCategory('Resistor')
    setQuantity('1')
    setNotes('')
    setEditingItemId(null)
  }

  function addItem() {
    if (!activeProject || !itemName.trim()) return

    const parsedQuantity = Number(quantity)
    if (!Number.isSafeInteger(parsedQuantity) || parsedQuantity < 1) return

    const item: BOMItem = {
      id: editingItemId ?? crypto.randomUUID(),
      name: itemName.trim(),
      category,
      quantity: parsedQuantity,
      notes: notes.trim(),
    }

    const updated = projects.map((project) => {
      if (project.id !== activeProjectId) return project

      const items = editingItemId
        ? project.items.map((existing) =>
            existing.id === editingItemId ? item : existing,
          )
        : [...project.items, item]

      return { ...project, items }
    })

    persistProjects(updated)
    resetItemForm()
  }

  function editItem(item: BOMItem) {
    setEditingItemId(item.id)
    setItemName(item.name)
    setCategory(item.category)
    setQuantity(String(item.quantity))
    setNotes(item.notes)
  }

  function deleteItem(itemId: string) {
    const updated = projects.map((project) =>
      project.id === activeProjectId
        ? {
            ...project,
            items: project.items.filter((item) => item.id !== itemId),
          }
        : project,
    )

    persistProjects(updated)
    if (editingItemId === itemId) resetItemForm()
  }

  function handleLinkChange(notebookProjectId: string) {
    if (!activeProject) return

    const saved = linkBOMProjectToNotebookProject(
      activeProject.id,
      notebookProjectId || null,
    )

    if (!saved) {
      setLinkError(
        'This Notebook project already has a component list, or the project could not be found.',
      )
      return
    }

    setLinkError('')
    setStorageError(false)
    setLinkSelection(notebookProjectId)
    setProjects(loadBOMProjects())
  }

  const totalQuantity = activeProject?.items.reduce(
    (total, item) => total + item.quantity,
    0,
  ) ?? 0

  const activeProjectName = linkedNotebookProject?.title ?? activeProject?.name
  const quantityIsValid =
    Number.isSafeInteger(Number(quantity)) && Number(quantity) >= 1

  return (
    <div className="space-y-7">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-accent)]">
          Project planning
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
          Bill of Materials
        </h1>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          Manage component lists attached to your Project Notebook projects.
        </p>
      </div>

      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="font-semibold text-white">Create or open a project list</h2>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Each component list belongs to a project in your Project Notebook.
        </p>

        {notebookProjects.length > 0 ? (
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <select
              value={newListNotebookProjectId}
              onChange={(event) => setNewListNotebookProjectId(event.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-sidebar)] px-4 py-3 text-sm text-white outline-none focus:border-[var(--color-accent)]"
              aria-label="Select a Project Notebook project"
            >
              <option value="">Select a Notebook project...</option>
              {notebookProjects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={createOrOpenProjectList}
              disabled={!newListNotebookProjectId}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
            >
              {existingListForSelectedProject ? <ClipboardList size={16} /> : <Plus size={16} />}
              {existingListForSelectedProject ? 'Open component list' : 'Create component list'}
            </button>
          </div>
        ) : (
          <p className="mt-4 rounded-lg border border-dashed border-[var(--color-border)] p-4 text-sm text-[var(--color-muted)]">
            Create a project in Project Notebook before creating its component list.
          </p>
        )}
      </section>

      {projects.length > 0 && (
        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <label className="mb-3 block text-sm font-semibold text-white">
            Component lists
          </label>

          <div className="flex flex-wrap gap-2">
            {projects.map((project) => {
              const notebookProject = project.notebookProjectId
                ? notebookProjects.find(
                    (candidate) => candidate.id === project.notebookProjectId,
                  )
                : undefined
              const projectLabel = notebookProject?.title ?? project.name

              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => {
                    setActiveProjectId(project.id)
                    setLinkSelection(project.notebookProjectId ?? '')
                    setLinkError('')
                    resetItemForm()
                  }}
                  className={`rounded-lg border px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                    activeProjectId === project.id
                      ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                      : 'border-[var(--color-border)] text-[var(--color-muted)] hover:text-white'
                  }`}
                >
                  <span className="block">{projectLabel}</span>
                  <span className="mt-1 block text-[10px] font-normal opacity-70">
                    {notebookProject ? 'Notebook project' : 'Unlinked list'}
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      )}

      {activeProject ? (
        <>
          <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  {activeProject.notebookProjectId ? (
                    <Link2 size={16} className="text-[var(--color-accent)]" />
                  ) : (
                    <Unlink size={16} className="text-[var(--color-muted)]" />
                  )}
                  <h2 className="font-semibold text-white">Notebook project connection</h2>
                </div>
                <p className="mt-1 text-xs text-[var(--color-muted)]">
                  {linkedNotebookProject
                    ? `This component list belongs to ${linkedNotebookProject.title}.`
                    : activeProject.notebookProjectId
                      ? 'The linked Notebook project no longer exists. Choose another project.'
                      : 'This is an older standalone list. Link it to a Notebook project to keep everything together.'}
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:min-w-64">
                <label htmlFor="bom-notebook-project" className="text-xs font-semibold text-[var(--color-muted)]">
                  Associate with project
                </label>
                <select
                  id="bom-notebook-project"
                  value={linkSelection}
                  onChange={(event) => handleLinkChange(event.target.value)}
                  className="rounded-lg border border-[var(--color-border)] bg-[var(--color-sidebar)] px-3 py-2.5 text-sm text-white outline-none focus:border-[var(--color-accent)]"
                >
                  <option value="">Not linked</option>
                  {notebookProjects.map((project) => {
                    const linkedList = findBOMProjectForNotebookProject(
                      project.id,
                      projects,
                    )
                    const unavailable = linkedList && linkedList.id !== activeProject.id

                    return (
                      <option key={project.id} value={project.id} disabled={Boolean(unavailable)}>
                        {project.title}{unavailable ? ' (has a component list)' : ''}
                      </option>
                    )
                  })}
                </select>
              </div>
            </div>
            {linkError && (
              <p role="alert" className="mt-3 text-xs text-red-400">
                {linkError}
              </p>
            )}
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                Unique components
              </p>
              <p className="mt-2 text-3xl font-bold text-white">
                {activeProject.items.length}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                Total quantity
              </p>
              <p className="mt-2 text-3xl font-bold text-white">
                {totalQuantity}
              </p>
            </div>
          </section>

          <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-white">
                  {editingItemId ? 'Edit component' : 'Add component'}
                </h2>
                <p className="mt-1 text-xs text-[var(--color-muted)]">
                  {activeProjectName}
                </p>
              </div>

              {editingItemId && (
                <button
                  type="button"
                  onClick={resetItemForm}
                  className="text-[var(--color-muted)] hover:text-white"
                  aria-label="Cancel editing"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="bom-item-name" className="mb-2 block text-xs font-semibold text-[var(--color-muted)]">
                  Component name
                </label>
                <input
                  id="bom-item-name"
                  value={itemName}
                  onChange={(event) => setItemName(event.target.value)}
                  placeholder="e.g. 220Ω resistor"
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-sidebar)] px-4 py-3 text-sm text-white outline-none focus:border-[var(--color-accent)]"
                />
              </div>

              <div>
                <label htmlFor="bom-category" className="mb-2 block text-xs font-semibold text-[var(--color-muted)]">
                  Category
                </label>
                <select
                  id="bom-category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-sidebar)] px-4 py-3 text-sm text-white outline-none focus:border-[var(--color-accent)]"
                >
                  {[
                    'Resistor',
                    'Capacitor',
                    'LED',
                    'Diode',
                    'Transistor',
                    'Inductor',
                    'Integrated circuit',
                    'Other',
                  ].map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="bom-quantity" className="mb-2 block text-xs font-semibold text-[var(--color-muted)]">
                  Quantity
                </label>
                <input
                  id="bom-quantity"
                  type="number"
                  min="1"
                  step="1"
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-sidebar)] px-4 py-3 text-sm text-white outline-none focus:border-[var(--color-accent)]"
                />
              </div>

              <div>
                <label htmlFor="bom-notes" className="mb-2 block text-xs font-semibold text-[var(--color-muted)]">
                  Notes
                </label>
                <input
                  id="bom-notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Optional specifications..."
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-sidebar)] px-4 py-3 text-sm text-white outline-none focus:border-[var(--color-accent)]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={addItem}
              disabled={!itemName.trim() || !quantityIsValid}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {editingItemId ? <Check size={16} /> : <Plus size={16} />}
              {editingItemId ? 'Save changes' : 'Add component'}
            </button>
          </section>

          <section className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] p-5">
              <div className="flex items-center gap-2">
                <ClipboardList size={18} className="text-[var(--color-accent)]" />
                <h2 className="font-semibold text-white">Component list</h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Delete the component list "${activeProjectName}"? Its Notebook project and notes will remain.`)) {
                    deleteProject(activeProject.id)
                  }
                }}
                className="inline-flex items-center gap-2 text-xs font-semibold text-red-400 hover:text-red-300"
              >
                <Trash2 size={15} />
                Delete list
              </button>
            </div>

            {activeProject.items.length === 0 ? (
              <div className="p-10 text-center">
                <ClipboardList size={30} className="mx-auto text-[var(--color-muted)]" />
                <p className="mt-3 font-medium text-white">No components added yet</p>
                <p className="mt-1 text-sm text-[var(--color-muted)]">
                  Add your first component using the form above.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[var(--color-border)]">
                {activeProject.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <h3 className="font-semibold text-white">{item.name}</h3>
                      <p className="mt-1 text-xs text-[var(--color-muted)]">
                        {item.category} · Quantity: {item.quantity}
                      </p>
                      {item.notes && (
                        <p className="mt-2 text-sm text-[var(--color-muted)]">{item.notes}</p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => editItem(item)}
                        aria-label={`Edit ${item.name}`}
                        className="rounded-lg border border-[var(--color-border)] p-2.5 text-[var(--color-muted)] hover:text-white"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteItem(item.id)}
                        aria-label={`Delete ${item.name}`}
                        className="rounded-lg border border-[var(--color-border)] p-2.5 text-red-400 hover:bg-red-400/10"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      ) : (
        <section className="rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center">
          <ClipboardList size={32} className="mx-auto text-[var(--color-muted)]" />
          <h2 className="mt-4 font-semibold text-white">Select or create a component list</h2>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            Choose a Notebook project above to create its component list, or select an existing list.
          </p>
        </section>
      )}

      {storageError && (
        <p role="alert" className="rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">
          CircuitBench could not save these changes to browser storage. Check available browser storage and try again.
        </p>
      )}
    </div>
  )
}
