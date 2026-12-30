export type ProjectStatus = 'Planning' | 'In progress' | 'Completed'

export interface CalculationValue {
  label: string
  value: string
}

export interface SavedCalculation {
  id: string
  calculator: string
  title: string
  createdAt: string
  inputs: CalculationValue[]
  results: CalculationValue[]
  formula: string
  steps: string[]
}

export interface NotebookProject {
  id: string
  title: string
  description: string
  notes: string
  status: ProjectStatus
  createdAt: string
  updatedAt: string
  calculations: SavedCalculation[]
}

export const NOTEBOOK_STORAGE_KEY = 'circuitbench-project-notebook-v1'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isCalculationValue(value: unknown): value is CalculationValue {
  return (
    isRecord(value) &&
    typeof value.label === 'string' &&
    typeof value.value === 'string'
  )
}

function isSavedCalculation(value: unknown): value is SavedCalculation {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.calculator === 'string' &&
    typeof value.title === 'string' &&
    typeof value.createdAt === 'string' &&
    Array.isArray(value.inputs) &&
    value.inputs.every(isCalculationValue) &&
    Array.isArray(value.results) &&
    value.results.every(isCalculationValue) &&
    typeof value.formula === 'string' &&
    Array.isArray(value.steps) &&
    value.steps.every((step) => typeof step === 'string')
  )
}

function isProject(value: unknown): value is Omit<NotebookProject, 'calculations'> & {
  calculations?: unknown
} {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.description === 'string' &&
    typeof value.notes === 'string' &&
    ['Planning', 'In progress', 'Completed'].includes(String(value.status)) &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  )
}

export function loadProjects(): NotebookProject[] {
  try {
    const stored = localStorage.getItem(NOTEBOOK_STORAGE_KEY)
    if (!stored) return []

    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) return []

    return parsed.filter(isProject).map((project) => ({
      ...project,
      status: project.status as ProjectStatus,
      calculations: Array.isArray(project.calculations)
        ? project.calculations.filter(isSavedCalculation)
        : [],
    }))
  } catch {
    return []
  }
}

export function saveProjects(projects: NotebookProject[]): boolean {
  try {
    localStorage.setItem(NOTEBOOK_STORAGE_KEY, JSON.stringify(projects))
    window.dispatchEvent(new Event('circuitbench-notebook-updated'))
    return true
  } catch {
    return false
  }
}

export function saveCalculationToProject(
  projectId: string,
  calculation: Omit<SavedCalculation, 'id' | 'createdAt'>,
): boolean {
  const projects = loadProjects()
  const projectExists = projects.some((project) => project.id === projectId)

  if (!projectExists) return false

  const updatedProjects = projects.map((project) =>
    project.id === projectId
      ? {
          ...project,
          calculations: [
            {
              ...calculation,
              id: crypto.randomUUID(),
              createdAt: new Date().toISOString(),
            },
            ...project.calculations,
          ],
          updatedAt: new Date().toISOString(),
        }
      : project,
  )

  return saveProjects(updatedProjects)
}

export function deleteCalculationFromProject(
  projectId: string,
  calculationId: string,
): boolean {
  const projects = loadProjects()
  const updatedProjects = projects.map((project) =>
    project.id === projectId
      ? {
          ...project,
          calculations: project.calculations.filter(
            (calculation) => calculation.id !== calculationId,
          ),
          updatedAt: new Date().toISOString(),
        }
      : project,
  )

  return saveProjects(updatedProjects)
}
