import { loadProjects } from '../notebook/notebookStorage'

export interface BOMItem {
  id: string
  name: string
  category: string
  quantity: number
  notes: string
}

export interface BOMProject {
  id: string
  name: string
  /** Links this component list to its canonical Project Notebook project. */
  notebookProjectId?: string
  items: BOMItem[]
}

export const BOM_STORAGE_KEY = 'circuitbench-bom-projects'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isBOMItem(value: unknown): value is BOMItem {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.category === 'string' &&
    Number.isInteger(value.quantity) &&
    Number(value.quantity) >= 1 &&
    typeof value.notes === 'string'
  )
}

function isBOMProject(value: unknown): value is BOMProject {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    (value.notebookProjectId === undefined ||
      typeof value.notebookProjectId === 'string') &&
    Array.isArray(value.items) &&
    value.items.every(isBOMItem)
  )
}

export function loadBOMProjects(): BOMProject[] {
  try {
    const stored = localStorage.getItem(BOM_STORAGE_KEY)
    if (!stored) return []

    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) return []

    // Older BOM records without notebookProjectId remain valid and are preserved.
    return parsed.filter(isBOMProject)
  } catch {
    return []
  }
}

export function saveBOMProjects(projects: BOMProject[]): boolean {
  try {
    localStorage.setItem(BOM_STORAGE_KEY, JSON.stringify(projects))
    window.dispatchEvent(new Event('circuitbench-bom-updated'))
    return true
  } catch {
    return false
  }
}

export function findBOMProjectForNotebookProject(
  notebookProjectId: string,
  projects: BOMProject[] = loadBOMProjects(),
): BOMProject | undefined {
  return projects.find(
    (project) => project.notebookProjectId === notebookProjectId,
  )
}

/**
 * Associate an existing BOM list with a Notebook project. Passing null unlinks
 * it without deleting or changing any component data.
 */
export function linkBOMProjectToNotebookProject(
  bomProjectId: string,
  notebookProjectId: string | null,
): boolean {
  const bomProjects = loadBOMProjects()
  const target = bomProjects.find((project) => project.id === bomProjectId)
  if (!target) return false

  if (notebookProjectId) {
    const notebookProject = loadProjects().find(
      (project) => project.id === notebookProjectId,
    )
    if (!notebookProject) return false

    const alreadyLinked = bomProjects.some(
      (project) =>
        project.id !== bomProjectId &&
        project.notebookProjectId === notebookProjectId,
    )
    if (alreadyLinked) return false

    return saveBOMProjects(
      bomProjects.map((project) =>
        project.id === bomProjectId
          ? { ...project, name: notebookProject.title, notebookProjectId }
          : project,
      ),
    )
  }

  return saveBOMProjects(
    bomProjects.map((project) => {
      if (project.id !== bomProjectId) return project
      return { id: project.id, name: project.name, items: project.items }
    }),
  )
}
