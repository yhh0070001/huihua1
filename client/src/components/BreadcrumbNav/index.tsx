import { Breadcrumb } from 'antd'
import { useFileStore } from '@/store/useFileStore'
import { fileApi } from '@/api/file'
import { message } from 'antd'

export default function BreadcrumbNav() {
  const { currentPath, setCurrentPath, setFiles } = useFileStore()

  const handleClick = async (index: number) => {
    if (index === currentPath.length - 1) return
    const newPath = currentPath.slice(0, index + 1)
    setCurrentPath(newPath)
    try {
      const parentId = newPath[newPath.length - 1]?.id
      const res = await fileApi.getFiles({ parentId: parentId || undefined })
      setFiles(res.data)
    } catch {
      message.error('加载失败')
    }
  }

  const items = currentPath.map((item, index) => ({
    title: (
      <span
        style={{
          cursor: index < currentPath.length - 1 ? 'pointer' : 'default',
          color: index < currentPath.length - 1 ? 'var(--text-accent)' : 'var(--text-primary)',
        }}
        onClick={() => handleClick(index)}
      >
        {item.name}
      </span>
    ),
  }))

  return <Breadcrumb items={items} />
}
