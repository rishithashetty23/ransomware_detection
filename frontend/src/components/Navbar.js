import React from 'react';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';

const NavigationBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <Navbar bg="danger" variant="dark" expand="lg" className="mb-0">
      <Container fluid>
        <Navbar.Brand href="/">
          🛡️ Ransomware Detection System
        </Navbar.Brand>
        
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link 
              onClick={() => navigate('/')}
              active={location.pathname === '/'}
            >
              📊 Dashboard
            </Nav.Link>
            <Nav.Link 
              onClick={() => navigate('/scanner')}
              active={location.pathname === '/scanner'}
            >
              🔍 Scanner
            </Nav.Link>
            <Nav.Link 
              onClick={() => navigate('/response')}
              active={location.pathname === '/response'}
            >
              🚨 Response
            </Nav.Link>
          </Nav>
          
          <Nav>
            <Navbar.Text className="me-3">
              Welcome, <strong>{user.username || 'User'}</strong>
            </Navbar.Text>
            <Button variant="outline-light" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavigationBar;
