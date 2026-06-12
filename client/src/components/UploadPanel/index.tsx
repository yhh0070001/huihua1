import { Button, Progress } from 'antd'
import { CloseOutlined, CheckCircleOutlined, LoadingOutlined } from '@ant-design/icons'
import { useUploadStore } from '@/store/useUploadStore'
import { formatSize } from '@/utils/fileHelper'
import styles from './index.module.css'

export default function UploadPanel() {
  const { tasks, visible, setVisible, clearCompleted } = useUploadStore()

  if (!visible || tasks.length === 0) return null

  const activeCount = tasks.filter((t) => t.status === 'uploading' || t.status === 'hashing').length

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <span>
          {activeCount > 0 ? (
            <><LoadingOutlined style={{ marginRight: 6, color: 'var(--text-secondary)' }} />上传中 ({activeCount})</>
          ) : (
            <><CheckCircleOutlined style={{ color: '#34d399', marginRight: 6 }} />上传完成</>
          )}
        </span>
        <div className={styles.headerActions}>
          <Button size="small" type="text" onClick={clearCompleted} style={{ fontSize: 12 }}>清除</Button>
          <Button size="small" type="text" icon={<CloseOutlined />} onClick={() => setVisible(false)} />
        </div>
      </div>
      <div className={styles.list}>
        {tasks.map((task) => (
          <div key={task.id} className={styles.item}>
            <div className={styles.itemName}>{task.name}</div>
            <div className={styles.itemInfo}>
              <span>{formatSize(task.size)}</span>
              <span>
                {task.status === 'instant' && <span className={styles.statusInstant}>秒传成功</span>}
                {task.status === 'success' && <span className={styles.statusSuccess}>上传成功</span>}
                {task.status === 'error' && <span className={styles.statusError}>{task.error}</span>}
                {task.status === 'hashing' && <span className={styles.statusHashing}>计算中...</span>}
              </span>
            </div>
            {(task.status === 'uploading' || task.status === 'hashing') && (
              <Progress
                percent={task.progress}
                size="small"
                strokeColor={{ from: '#d4d4d4', to: '#a0a0a0' }}
                trailColor="rgba(255,255,255,0.08)"
                showInfo={false}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
