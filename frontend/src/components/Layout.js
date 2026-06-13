import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';

const Layout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <div className="d-flex">
      {/* Sidebar */}
      <div className="sidebar" style={{ width: '260px', minHeight: '100vh' }}>
        <div className="p-3">
          <h4 className="text-white text-center mb-4">📊 PM Tool</h4>
          <hr className="bg-light" />
          <Nav className="flex-column">
            <Nav.Link 
              as={Link} 
              to="/dashboard" 
              className={`text-white mb-2 ${isActive('/dashboard')}`}
            >
              📈 Dashboard
            </Nav.Link>
            <Nav.Link 
              as={Link} 
              to="/projects" 
              className={`text-white mb-2 ${isActive('/projects')}`}
            >
              🚀 Projects
            </Nav.Link>
            <Nav.Link 
              as={Link} 
              to="/tasks" 
              className={`text-white mb-2 ${isActive('/tasks')}`}
            >
              ✅ Tasks
            </Nav.Link>
          </Nav>
          
          <div className="position-absolute bottom-0 pb-3" style={{ width: 'calc(100% - 2rem)' }}>
            <hr className="bg-light" />
            <div className="text-white small">
              <p className="mb-1">{user?.name}</p>
              <p className="mb-2 text-muted" style={{ fontSize: '12px' }}>{user?.email}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-grow-1">
        <Navbar bg="white" expand="lg" className="shadow-sm px-4">
          <Container fluid>
            <Navbar.Brand className="fw-bold">
              Welcome back, {user?.name}! 👋
            </Navbar.Brand>
            <Navbar.Toggle aria-controls="basic-navbar-nav" />
            <Navbar.Collapse id="basic-navbar-nav" className="justify-content-end">
              <Button 
                variant="outline-danger" 
                onClick={handleLogout} 
                size="sm"
                className="px-3"
              >
                Logout
              </Button>
            </Navbar.Collapse>
          </Container>
        </Navbar>

        <Container fluid className="p-4 fade-in">
          <Outlet />
        </Container>
      </div>
    </div>
  );
};

export default Layout;