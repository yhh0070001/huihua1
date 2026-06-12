import { useEffect, useState } from 'react'
import { Card, Row, Col, Statistic } from 'antd'
import { UserOutlined, CloudOutlined, TeamOutlined } from '@ant-design/icons'
import { adminApi } from '@/api/admin'
import { formatSize } from '@/utils/fileHelper'

export default function AdminStats() {
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    adminApi.getStats().then((res) => setStats(res.data)).catch(() => {})
  }, [])

  if (!stats) return null

  return (
    <div>
      <h3 style={{ marginBottom: 16 }}>系统统计</h3>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="总用户数"
              value={stats.totalUsers}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="活跃用户"
              value={stats.activeUsers}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="总存储使用"
              value={formatSize(stats.totalStorageUsed)}
              prefix={<CloudOutlined />}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
