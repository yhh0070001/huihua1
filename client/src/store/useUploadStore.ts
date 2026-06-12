import { create } from 'zustand'

export interface UploadTask {
  id: string
  name: string
  size: number
  progress: number
  status: 'pending' | 'hashing' | 'uploading' | 'success' | 'error' | 'instant'
  error?: string
}

interface UploadState {
  tasks: UploadTask[]
  visible: boolean
  addTask: (task: UploadTask) => void
  updateTask: (id: string, updates: Partial<UploadTask>) => void
  removeTask: (id: string) => void
  clearCompleted: () => void
  setVisible: (visible: boolean) => void
}

export const useUploadStore = create<UploadState>((set) => ({
  tasks: [],
  visible: false,
  addTask: (task) => set((state) => ({ tasks: [...state.tasks, task], visible: true })),
  updateTask: (id, updates) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    })),
  removeTask: (id) => set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),
  clearCompleted: () =>
    set((state) => ({
      tasks: state.tasks.filter((t) => t.status !== 'success' && t.status !== 'instant'),
    })),
  setVisible: (visible) => set({ visible }),
}))
