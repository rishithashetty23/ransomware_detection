import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, ProgressBar, Badge, Table } from 'react-bootstrap';
import { scannerAPI } from '../services/api';

const Scanner = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setScanResult(null);
      setError('');
    }
  };

  const handleScan = async () => {
    if (!selectedFile) {
      setError('Please select a file to scan');
      return;
    }

    setScanning(true);
    setError('');
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const response = await scannerAPI.uploadFile(formData);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      setScanResult(response.data.result);
      setSelectedFile(null);
      
      // Reset file input
      document.getElementById('fileInput').value = '';
      
    } catch (err) {
      setError(err.response?.data?.message || 'Scan failed. Please try again.');
    } finally {
      setScanning(false);
      setTimeout(() => setUploadProgress(0), 2000);
    }
  };

  const getThreatBadgeVariant = (threatLevel) => {
    switch (threatLevel) {
      case 'Critical': return 'danger';
      case 'High': return 'warning';
      case 'Medium': return 'info';
      case 'Low': return 'secondary';
      case 'Safe': return 'success';
      default: return 'secondary';
    }
  };

  return (
    <Container fluid className="py-4">
      <Row className="mb-4">
        <Col>
          <h2 className="display-6">🔍 File Scanner</h2>
          <p className="text-muted">Upload files to scan for ransomware and malware threats</p>
        </Col>
      </Row>

      {/* Upload Section */}
      <Row className="mb-4">
        <Col lg={8}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">📤 Upload & Scan File</h5>
            </Card.Header>
            <Card.Body className="p-4">
              {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
              
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Select File to Scan</Form.Label>
                  <Form.Control
                    id="fileInput"
                    type="file"
                    onChange={handleFileSelect}
                    disabled={scanning}
                    size="lg"
                  />
                  <Form.Text className="text-muted">
                    Maximum file size: 16MB. Supported formats: .exe, .dll, .zip, .pdf, and more
                  </Form.Text>
                </Form.Group>

                {selectedFile && (
                  <Alert variant="info" className="mb-3">
                    <strong>Selected:</strong> {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
                  </Alert>
                )}

                {uploadProgress > 0 && (
                  <div className="mb-3">
                    <small className="text-muted">Scanning progress...</small>
                    <ProgressBar 
                      now={uploadProgress} 
                      label={`${uploadProgress}%`} 
                      animated 
                      variant={uploadProgress === 100 ? 'success' : 'primary'}
                    />
                  </div>
                )}

                <Button
                  variant="danger"
                  size="lg"
                  onClick={handleScan}
                  disabled={!selectedFile || scanning}
                  className="w-100"
                >
                  {scanning ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Scanning...
                    </>
                  ) : (
                    <>🔍 Start Scan</>
                  )}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        {/* Info Card */}
        <Col lg={4}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-info text-white">
              <h5 className="mb-0">ℹ️ Scanner Info</h5>
            </Card.Header>
            <Card.Body>
              <h6 className="mb-3">How it works:</h6>
              <ul className="small">
                <li>Upload any file for analysis</li>
                <li>ML model extracts 15+ features</li>
                <li>RandomForest classifier predicts threat</li>
                <li>Results include confidence score</li>
                <li>Automatic threat quarantine available</li>
              </ul>
              
              <hr />
              
              <div className="text-center">
                <div className="mb-2">
                  <strong>Model Accuracy</strong>
                </div>
                <h3 className="text-success mb-0">94.5%</h3>
                <small className="text-muted">RandomForest v1.0</small>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Scan Result */}
      {scanResult && (
        <Row className="mb-4">
          <Col lg={12}>
            <Card className={`border-0 shadow-sm ${scanResult.is_malicious ? 'border-danger' : 'border-success'}`}>
              <Card.Header className={scanResult.is_malicious ? 'bg-danger text-white' : 'bg-success text-white'}>
                <div className="d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">
                    {scanResult.is_malicious ? '🚨 Threat Detected!' : '✅ File is Clean'}
                  </h5>
                  <Badge bg={getThreatBadgeVariant(scanResult.threat_level)} className="fs-6">
                    {scanResult.threat_level}
                  </Badge>
                </div>
              </Card.Header>
              <Card.Body className="p-4">
                <Row>
                  <Col md={6}>
                    <h6>Scan Details</h6>
                    <Table bordered size="sm" className="mb-0">
                      <tbody>
                        <tr>
                          <td><strong>File Name</strong></td>
                          <td>{scanResult.filename}</td>
                        </tr>
                        <tr>
                          <td><strong>Prediction</strong></td>
                          <td>
                            <Badge bg={scanResult.is_malicious ? 'danger' : 'success'}>
                              {scanResult.prediction}
                            </Badge>
                          </td>
                        </tr>
                        <tr>
                          <td><strong>Confidence</strong></td>
                          <td>{scanResult.confidence.toFixed(2)}%</td>
                        </tr>
                        <tr>
                          <td><strong>Threat Level</strong></td>
                          <td>
                            <Badge bg={getThreatBadgeVariant(scanResult.threat_level)}>
                              {scanResult.threat_level}
                            </Badge>
                          </td>
                        </tr>
                        <tr>
                          <td><strong>Scan Time</strong></td>
                          <td>{new Date(scanResult.timestamp).toLocaleString()}</td>
                        </tr>
                      </tbody>
                    </Table>
                  </Col>

                  <Col md={6}>
                    <h6>Recommendations</h6>
                    <ul className="mb-0">
                      {scanResult.recommendations.map((rec, index) => (
                        <li key={index} className="mb-2">
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </Col>
                </Row>

                {scanResult.is_malicious && (
                  <div className="mt-4 text-center">
                    <Alert variant="warning" className="mb-0">
                      <strong>⚠️ Warning:</strong> This file has been identified as potentially malicious. 
                      Do not execute or open this file. Consider quarantining immediately.
                    </Alert>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Features Info */}
      <Row>
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-secondary text-white">
              <h5 className="mb-0">🎯 Detection Features</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={3}>
                  <ul className="small mb-0">
                    <li>File Entropy Analysis</li>
                    <li>File Size Patterns</li>
                    <li>Suspicious String Detection</li>
                    <li>PE Characteristics</li>
                  </ul>
                </Col>
                <Col md={3}>
                  <ul className="small mb-0">
                    <li>API Call Analysis</li>
                    <li>Network Activity</li>
                    <li>File Operations</li>
                    <li>Registry Modifications</li>
                  </ul>
                </Col>
                <Col md={3}>
                  <ul className="small mb-0">
                    <li>Process Behavior</li>
                    <li>Cryptographic Operations</li>
                    <li>Obfuscation Detection</li>
                    <li>Packer Detection</li>
                  </ul>
                </Col>
                <Col md={3}>
                  <ul className="small mb-0">
                    <li>Suspicious Imports</li>
                    <li>Code Complexity</li>
                    <li>Behavioral Scoring</li>
                    <li>Machine Learning Classification</li>
                  </ul>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Scanner;
