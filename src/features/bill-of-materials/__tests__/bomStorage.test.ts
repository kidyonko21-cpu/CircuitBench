import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  BOM_STORAGE_KEY,
  findBOMProjectForNotebookProject,
  linkBOMProjectToNotebookProject,
  loadBOMProjects,
  saveBOMProjects,
  type BOMProject,
} from '../bomStorage'
import { NOTEBOOK_STORAGE_KEY, type NotebookProject } from '../../notebook/notebookStorage'

function createNotebookProject(id: string, title: string): NotebookProject {
  const timestamp = '2026-12-30T12:00:00.000Z'
  return {
    id,
    title,
    description: '',
    notes: '',
    status: 'Planning',
    createdAt: timestamp,
    updatedAt: timestamp,
    calculations: [],
  }
}

function createBOMProject(id: string, name: string): BOMProject {
  return {
    id,
    name,
    items: [
      {
        id: 'item-1',
        name: '220 Ω resistor',
        category: 'Resistor',
        quantity: 4,
        notes: 'Quarter-watt',
      },
    ],
  }
}

describe('BOM storage and Notebook project linking', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('loads valid legacy BOM projects without changing their data', () => {
    const legacyProject = createBOMProject('bom-1', 'LED project')
    localStorage.setItem(BOM_STORAGE_KEY, JSON.stringify([legacyProject]))

    expect(loadBOMProjects()).toEqual([legacyProject])
  })

  it('filters malformed BOM records', () => {
    localStorage.setItem(
      BOM_STORAGE_KEY,
      JSON.stringify([
        createBOMProject('bom-1', 'Valid list'),
        { id: 'broken', name: 'Broken list', items: [{ quantity: 0 }] },
      ]),
    )

    expect(loadBOMProjects()).toEqual([createBOMProject('bom-1', 'Valid list')])
  })

  it('saves BOM projects and emits an update event', () => {
    const listener = vi.fn()
    window.addEventListener('circuitbench-bom-updated', listener)

    expect(saveBOMProjects([createBOMProject('bom-1', 'LED project')])).toBe(true)
    expect(listener).toHaveBeenCalledOnce()
    expect(loadBOMProjects()).toHaveLength(1)

    window.removeEventListener('circuitbench-bom-updated', listener)
  })

  it('links a legacy BOM list to an existing Notebook project', () => {
    const bomProject = createBOMProject('bom-1', 'Old list name')
    localStorage.setItem(BOM_STORAGE_KEY, JSON.stringify([bomProject]))
    localStorage.setItem(
      NOTEBOOK_STORAGE_KEY,
      JSON.stringify([createNotebookProject('notebook-1', 'LED Flasher')]),
    )

    expect(linkBOMProjectToNotebookProject('bom-1', 'notebook-1')).toBe(true)
    expect(findBOMProjectForNotebookProject('notebook-1')).toMatchObject({
      id: 'bom-1',
      name: 'LED Flasher',
      notebookProjectId: 'notebook-1',
      items: bomProject.items,
    })
  })

  it('does not link to a Notebook project that does not exist', () => {
    localStorage.setItem(BOM_STORAGE_KEY, JSON.stringify([createBOMProject('bom-1', 'List')]))

    expect(linkBOMProjectToNotebookProject('bom-1', 'missing-project')).toBe(false)
    expect(loadBOMProjects()[0].notebookProjectId).toBeUndefined()
  })

  it('prevents two BOM lists from linking to the same Notebook project', () => {
    localStorage.setItem(
      BOM_STORAGE_KEY,
      JSON.stringify([
        { ...createBOMProject('bom-1', 'First'), notebookProjectId: 'notebook-1' },
        createBOMProject('bom-2', 'Second'),
      ]),
    )
    localStorage.setItem(
      NOTEBOOK_STORAGE_KEY,
      JSON.stringify([createNotebookProject('notebook-1', 'Project')]),
    )

    expect(linkBOMProjectToNotebookProject('bom-2', 'notebook-1')).toBe(false)
    expect(loadBOMProjects()[1].notebookProjectId).toBeUndefined()
  })

  it('unlinks a BOM list without deleting its components', () => {
    const project: BOMProject = {
      ...createBOMProject('bom-1', 'LED Flasher'),
      notebookProjectId: 'notebook-1',
    }
    localStorage.setItem(BOM_STORAGE_KEY, JSON.stringify([project]))

    expect(linkBOMProjectToNotebookProject('bom-1', null)).toBe(true)
    expect(loadBOMProjects()[0]).toEqual(createBOMProject('bom-1', 'LED Flasher'))
  })
})
