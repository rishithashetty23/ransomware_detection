
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Button, Alert, Modal } from 'react-bootstrap';
import { threatAPI, scannerAPI } from '../services/api';

const ThreatResponse = () => {
  const [threats, setThreats] = useState([]);
  const [scanHistory, setScanHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedThreat, setSelectedThreat] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [threatsRes, historyRes] = await Promise.all([
        threatAPI.getThreats(),
        scannerAPI.getScanHistory()
      ]);
      
      setThreats(threatsRes.data.threats);
      setScanHistory(historyRes.data.scans);
    } catch (error) {
      setError('Failed to fetch threat data');
    } finally {
      setLoading(false);
    }
  };

  const handleQuarantine = async (threatId) => {
    setActionLoading(true);
    try {
      await threatAPI.quarantineThreat(threatId);
      
      // Update local state
      setThreats(threats.map(t => 
        t.id === threatId ? { ...t, status: 'Quarantined' } : t
      ));
      
      setShowModal(false);
      setError('');
    } catch (err) {
      setError('Failed to quarantine threat');
    } finally {
      setActionLoading(false);
    }
  };

  const openQuarantineModal = (threat) => {
    setSelectedThreat(threat);
    setShowModal(true);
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
      <div className="spinner-border text-danger" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <h2 className="display-6">🚨 Threat Response Center</h2>
          <p className="text-muted">Monitor and respond to detected security threats</p>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="border-0 shadow-sm border-danger">
            <Card.Body className="text-center">
              <div className="display-4 text-danger mb-2">⚠️</div>
              <h5>Active Threats</h5>
              <h2 className="text-danger">
                {threats.filter(t => t.status === 'Detected').length}
              </h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="border-0 shadow-sm border-warning">
            <Card.Body className="text-center">
              <div className="display-4 text-warning mb-2">🔒</div>
              <h5>Quarantined</h5>
              <h2 className="text-warning">
                {threats.filter(t => t.status === 'Quarantined').length}
              </h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="border-0 shadow-sm border-success">
            <Card.Body className="text-center">
              <div className="display-4 text-success mb-2">✅</div>
              <h5>Resolved</h5>
              <h2 className="text-success">
                {threats.filter(t => t.status === 'Resolved').length}
              </h2>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Threats Table */}
      <Row className="mb-4">
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-danger text-white">
              <h5 className="mb-0">🚨 Detected Threats</h5>
            </Card.Header>
            <Card.Body className="p-0">
              {threats.length > 0 ? (
                <div className="table-responsive">
                  <Table hover className="mb-0">
                    <thead className="bg-light">
                      <tr>
                        <th>#</th>
                        <th>File Name</th>
                        <th>Threat Level</th>
                        <th>Confidence</th>
                        <th>Status</th>
                        <th>Detected At</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {threats.map((threat) => (
                        <tr key={threat.id}>
                          <td>{threat.id}</td>
                          <td className="text-truncate" style={{ maxWidth: '200px' }}>
                            <strong>{threat.filename}</strong>
                          </td>
                          <td>
                            <Badge bg={getThreatBadgeVariant(threat.threat_level)}>
                              {threat.threat_level}
                            </Badge>
                          </td>
                          <td>{threat.confidence.toFixed(1)}%</td>
                          <td>
                            <Badge bg={threat.status === 'Quarantined' ? 'warning' : 'danger'}>
                              {threat.status}
                            </Badge>
                          </td>
                          <td>{new Date(threat.timestamp).toLocaleString()}</td>
                          <td>
                            {threat.status === 'Detected' && (
                              <Button
                                variant="warning"
                                size="sm"
                                onClick={() => openQuarantineModal(threat)}
                              >
                                🔒 Quarantine
                              </Button>
                            )}
                            {threat.status === 'Quarantined' && (
                              <Badge bg="secondary">Secured</Badge>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <div className="text-center text-muted py-5">
                  <div className="display-1 mb-3">🛡️</div>
                  <h5>No Threats Detected</h5>
                  <p>Your system is currently secure</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Scan History */}
      <Row>
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-info text-white">
              <h5 className="mb-0">📋 Complete Scan History</h5>
            </Card.Header>
            <Card.Body className="p-0">
              {scanHistory.length > 0 ? (
                <div className="table-responsive" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                  <Table hover className="mb-0">
                    <thead className="sticky-top bg-light">
                      <tr>
                        <th>#</th>
                        <th>File Name</th>
                        <th>Result</th>
                        <th>Confidence</th>
                        <th>Threat Level</th>
                        <th>Scan Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {scanHistory.map((scan) => (
                        <tr key={scan.id}>
                          <td>{scan.id}</td>
                          <td className="text-truncate" style={{ maxWidth: '200px' }}>
                            {scan.filename}
                          </td>
                          <td>
                            <Badge bg={scan.is_malicious ? 'danger' : 'success'}>
                              {scan.is_malicious ? '🚨 Malicious' : '✅ Clean'}
                            </Badge>
                          </td>
                          <td>{scan.confidence.toFixed(1)}%</td>
                          <td>
                            <Badge bg={getThreatBadgeVariant(scan.threat_level)}>
                              {scan.threat_level}
                            </Badge>
                          </td>
                          <td>{new Date(scan.timestamp).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <div className="text-center text-muted py-5">
                  <p>No scan history available</p>
                  <small>Start scanning files to see history</small>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quarantine Confirmation Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton className="bg-warning">
          <Modal.Title>🔒 Quarantine Threat</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedThreat && (
            <>
              <p>Are you sure you want to quarantine this file?</p>
              <Alert variant="warning">
                <strong>File:</strong> {selectedThreat.filename}<br />
                <strong>Threat Level:</strong> {selectedThreat.threat_level}<br />
                <strong>Confidence:</strong> {selectedThreat.confidence.toFixed(1)}%
              </Alert>
              <p className="text-muted small mb-0">
                This action will move the file to a secure quarantine location and prevent execution.
              </p>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)} disabled={actionLoading}>
            Cancel
          </Button>
          <Button
            variant="warning"
            onClick={() => handleQuarantine(selectedThreat.id)}
            disabled={actionLoading}
          >
            {actionLoading ? 'Quarantining...' : '🔒 Quarantine Now'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default ThreatResponse;
