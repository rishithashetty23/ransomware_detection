import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Alert, Table, Badge } from 'react-bootstrap';
import { dashboardAPI, threatAPI } from '../services/api';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [threats, setThreats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, analyticsRes, threatsRes] = await Promise.all([
        dashboardAPI.getStats(),
        dashboardAPI.getAnalytics(),
        threatAPI.getThreats()
      ]);
      
      setStats(statsRes.data);
      setAnalytics(analyticsRes.data);
      setThreats(threatsRes.data.threats);
    } catch (error) {
      setError('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const COLORS = {
    Critical: '#dc3545',
    High: '#fd7e14',
    Medium: '#ffc107',
    Low: '#6c757d',
    Safe: '#28a745'
  };

  const getThreatBadgeVariant = (level) => {
    const variants = {
      Critical: 'danger',
      High: 'warning',
      Medium: 'info',
      Low: 'secondary',
      Safe: 'success'
    };
    return variants[level] || 'secondary';
  };

  if (loading) return (
    <div className="text-center mt-5">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading dashboard...</span>
      </div>
    </div>
  );

  if (error) return <Alert variant="danger">{error}</Alert>;

  // Prepare chart data
  const threatLevelData = analytics?.threat_by_level ? 
    Object.entries(analytics.threat_by_level).map(([name, value]) => ({
      name,
      value,
      fill: COLORS[name]
    })) : [];

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <h2 className="display-6">🛡️ Security Dashboard</h2>
          <p className="text-muted">Real-time ransomware detection and threat monitoring</p>
        </Col>
      </Row>

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="border-0 shadow-sm h-100 hover-card">
            <Card.Body className="text-center">
              <div className="display-4 text-primary mb-2">📊</div>
              <h5 className="card-title">Total Scans</h5>
              <h3 className="text-primary mb-0">{stats?.overview.total_scans || 0}</h3>
              <small className="text-muted">All time</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border-0 shadow-sm h-100 hover-card">
            <Card.Body className="text-center">
              <div className="display-4 text-danger mb-2">🚨</div>
              <h5 className="card-title">Threats Detected</h5>
              <h3 className="text-danger mb-0">{stats?.overview.threats_detected || 0}</h3>
              <small className="text-muted">Requires action</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border-0 shadow-sm h-100 hover-card">
            <Card.Body className="text-center">
              <div className="display-4 text-success mb-2">✅</div>
              <h5 className="card-title">Clean Files</h5>
              <h3 className="text-success mb-0">{stats?.overview.clean_files || 0}</h3>
              <small className="text-muted">Safe to use</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border-0 shadow-sm h-100 hover-card">
            <Card.Body className="text-center">
              <div className="display-4 text-info mb-2">📈</div>
              <h5 className="card-title">Detection Rate</h5>
              <h3 className="text-info mb-0">{stats?.overview.detection_rate || 0}%</h3>
              <small className="text-muted">Model accuracy</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Charts Row */}
      <Row className="mb-4">
        {/* Threat Distribution Pie Chart */}
        <Col lg={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-white border-bottom">
              <h5 className="mb-0">📊 Threat Distribution by Severity</h5>
            </Card.Header>
            <Card.Body>
              {threatLevelData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={threatLevelData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {threatLevelData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center text-muted py-5">
                  <p>No threat data available yet</p>
                  <small>Upload files to see threat distribution</small>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Threat Level Bar Chart */}
        <Col lg={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-white border-bottom">
              <h5 className="mb-0">📈 Threat Level Analysis</h5>
            </Card.Header>
            <Card.Body>
              {threatLevelData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={threatLevelData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill="#8884d8">
                      {threatLevelData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center text-muted py-5">
                  <p>No analysis data available yet</p>
                  <small>Start scanning files to generate analytics</small>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* System Status */}
      <Row className="mb-4">
        <Col lg={6}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white border-bottom">
              <h5 className="mb-0">⚙️ System Status</h5>
            </Card.Header>
            <Card.Body>
              <Table borderless className="mb-0">
                <tbody>
                  <tr>
                    <td><strong>Scanner Status</strong></td>
                    <td>
                      <Badge bg={stats?.system_status.scanner_active ? 'success' : 'danger'}>
                        {stats?.system_status.scanner_active ? '● Active' : '● Inactive'}
                      </Badge>
                    </td>
                  </tr>
                  <tr>
                    <td><strong>ML Model Status</strong></td>
                    <td>
                      <Badge bg="success">● {stats?.system_status.ml_model_status || 'Active'}</Badge>
                    </td>
                  </tr>
                  <tr>
                    <td><strong>Database Status</strong></td>
                    <td>
                      <Badge bg="success">● {stats?.system_status.database_status || 'Connected'}</Badge>
                    </td>
                  </tr>
                  <tr>
                    <td><strong>Model Accuracy</strong></td>
                    <td><strong className="text-success">{stats?.system_status.model_accuracy || 94.5}%</strong></td>
                  </tr>
                  <tr>
                    <td><strong>Last Update</strong></td>
                    <td>{new Date(stats?.system_status.last_update).toLocaleString()}</td>
                  </tr>
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>

        {/* Recent Threats */}
        <Col lg={6}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white border-bottom d-flex justify-content-between align-items-center">
              <h5 className="mb-0">🚨 Recent Threats</h5>
              <Badge bg="danger">{threats.length} Active</Badge>
            </Card.Header>
            <Card.Body className="p-0">
              {threats.length > 0 ? (
                <div className="table-responsive" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  <Table hover className="mb-0">
                    <thead className="sticky-top bg-light">
                      <tr>
                        <th>File</th>
                        <th>Level</th>
                        <th>Status</th>
                        <th>Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {threats.slice(0, 5).map((threat) => (
                        <tr key={threat.id}>
                          <td className="text-truncate" style={{ maxWidth: '150px' }}>
                            {threat.filename}
                          </td>
                          <td>
                            <Badge bg={getThreatBadgeVariant(threat.threat_level)}>
                              {threat.threat_level}
                            </Badge>
                          </td>
                          <td>
                            <Badge bg={threat.status === 'Quarantined' ? 'secondary' : 'danger'}>
                              {threat.status}
                            </Badge>
                          </td>
                          <td>
                            <small>{new Date(threat.timestamp).toLocaleTimeString()}</small>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <div className="text-center text-muted py-5">
                  <p className="mb-0">No threats detected</p>
                  <small>System is secure</small>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;
