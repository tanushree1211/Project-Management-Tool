import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeProjects: 0,
    planningProjects: 0,
    onHoldProjects: 0,
    completedProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    todoTasks: 0,
    reviewTasks: 0
  });
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [projectsRes, tasksRes] = await Promise.all([
        axios.get(`${process.env.REACT_APP_API_URL}/projects`),
        axios.get(`${process.env.REACT_APP_API_URL}/tasks`)
      ]);

      const projects = projectsRes.data.projects || [];
      const tasks = tasksRes.data.tasks || [];

      setStats({
        totalProjects: projects.length,
        activeProjects: projects.filter(p => p.status === 'Active').length,
        planningProjects: projects.filter(p => p.status === 'Planning').length,
        onHoldProjects: projects.filter(p => p.status === 'On Hold').length,
        completedProjects: projects.filter(p => p.status === 'Completed').length,
        totalTasks: tasks.length,
        completedTasks: tasks.filter(t => t.status === 'Completed').length,
        inProgressTasks: tasks.filter(t => t.status === 'In Progress').length,
        todoTasks: tasks.filter(t => t.status === 'To Do').length,
        reviewTasks: tasks.filter(t => t.status === 'Review').length
      });
      
      // Get recent tasks (last 5)
      setRecentTasks(tasks.slice(0, 5));
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  const StatCard = ({ title, value, color, icon }) => (
    <Card className="shadow-sm border-0 card-hover">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h6 className="text-muted mb-2">{title}</h6>
            <h2 className={`mb-0 text-${color}`}>{value}</h2>
          </div>
          <div className={`display-4 text-${color}`}>
            {icon}
          </div>
        </div>
      </Card.Body>
    </Card>
  );

  const getStatusBadge = (status) => {
    const badges = {
      'To Do': 'secondary',
      'In Progress': 'primary',
      'Review': 'warning',
      'Completed': 'success'
    };
    return badges[status] || 'secondary';
  };

  return (
    <div>
      <h2 className="mb-4">Dashboard 📊</h2>
      <p className="text-muted mb-4">Welcome back, {user?.name}! Here's your project overview.</p>
      
      {/* Project Statistics */}
      <h5 className="mb-3">Project Overview</h5>
      <Row className="mb-4">
        <Col md={3} className="mb-3">
          <StatCard title="Total Projects" value={stats.totalProjects} color="primary" icon="📁" />
        </Col>
        <Col md={3} className="mb-3">
          <StatCard title="Active Projects" value={stats.activeProjects} color="success" icon="🚀" />
        </Col>
        <Col md={3} className="mb-3">
          <StatCard title="Planning" value={stats.planningProjects} color="info" icon="📋" />
        </Col>
        <Col md={3} className="mb-3">
          <StatCard title="Completed" value={stats.completedProjects} color="success" icon="✅" />
        </Col>
      </Row>

      {/* Task Statistics */}
      <h5 className="mb-3">Task Overview</h5>
      <Row className="mb-4">
        <Col md={3} className="mb-3">
          <StatCard title="Total Tasks" value={stats.totalTasks} color="primary" icon="📝" />
        </Col>
        <Col md={3} className="mb-3">
          <StatCard title="To Do" value={stats.todoTasks} color="secondary" icon="⏳" />
        </Col>
        <Col md={3} className="mb-3">
          <StatCard title="In Progress" value={stats.inProgressTasks} color="info" icon="🔄" />
        </Col>
        <Col md={3} className="mb-3">
          <StatCard title="Completed" value={stats.completedTasks} color="success" icon="✅" />
        </Col>
      </Row>

      {/* Recent Tasks */}
      <Row>
        <Col md={6}>
          <Card className="shadow-sm border-0">
            <Card.Header className="bg-white fw-bold">📌 Recent Tasks</Card.Header>
            <Card.Body>
              {recentTasks.length === 0 ? (
                <p className="text-muted">No tasks yet. Create your first task!</p>
              ) : (
                recentTasks.map(task => (
                  <div key={task._id} className="mb-3 pb-2 border-bottom">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <h6 className="mb-1">{task.title}</h6>
                        <small className="text-muted">{task.project?.name}</small>
                      </div>
                      <span className={`badge bg-${getStatusBadge(task.status)}`}>
                        {task.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={6}>
          <Card className="shadow-sm border-0">
            <Card.Header className="bg-white fw-bold">💡 Quick Tips</Card.Header>
            <Card.Body>
              <div className="mb-3">
                <h6>🎯 Getting Started</h6>
                <p className="text-muted small">Create your first project to begin tracking work</p>
              </div>
              <div className="mb-3">
                <h6>✓ Task Management</h6>
                <p className="text-muted small">Break down projects into manageable tasks</p>
              </div>
              <div className="mb-3">
                <h6>👥 Team Collaboration</h6>
                <p className="text-muted small">Add team members to projects for better collaboration</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;