import { create } from 'zustand'
import type { FileItem } from '@/api/file'

interface FileState {
  files: FileItem[]
  currentPath: Array<{ id: number | null; name: string }>
  selectedIds: number[]
  viewMode: 'list' | 'grid'
  sortBy: string
  sortOrder: 'ASC' | 'DESC'
  setFiles: (files: FileItem[]) => void
  setCurrentPath: (path: Array<{ id: number | null; name: string }>) => void
  setSelectedIds: (ids: number[]) => void
  toggleSelect: (id: number) => void
  setViewMode: (mode: 'list' | 'grid') => void
  setSortBy: (sort: string, order: 'ASC' | 'DESC') => void
  getCurrentParentId: () => number | null
}

export const useFileStore = create<FileState>((set, get) => ({
  files: [],
  currentPath: [{ id: null, name: '全部文件' }],
  selectedIds: [],
  viewMode: 'list',
  sortBy: 'name',
  sortOrder: 'ASC',
  setFiles: (files) => set({ files }),
  setCurrentPath: (path) => set({ currentPath: path }),
  setSelectedIds: (ids) => set({ selectedIds: ids }),
  toggleSelect: (id) => {
    const { selectedIds } = get()
    if (selectedIds.includes(id)) {
      set({ selectedIds: selectedIds.filter((i) => i !== id) })
    } else {
      set({ selectedIds: [...selectedIds, id] })
    }
  },
  setViewMode: (mode) => set({ viewMode: mode }),
  setSortBy: (sortBy, sortOrder) => set({ sortBy, sortOrder }),
  getCurrentParentId: () => {
    const path = get().currentPath
    return path[path.length - 1]?.id ?? null
  },
}))
