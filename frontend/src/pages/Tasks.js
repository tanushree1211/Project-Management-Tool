import React, { useState, useEffect } from 'react';
import { Button, Modal, Form, Card, Row, Col, Alert, Spinner, Badge } from 'react-bootstrap';
import axios from 'axios';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    project: '',
    dueDate: '',
    priority: 'Medium',
    status: 'To Do'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tasksRes, projectsRes] = await Promise.all([
        axios.get(`${process.env.REACT_APP_API_URL}/tasks`),
        axios.get(`${process.env.REACT_APP_API_URL}/projects`)
      ]);
      setTasks(tasksRes.data.tasks);
      setProjects(projectsRes.data.projects);
    } catch (error) {
      setError('Failed to load data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/tasks`, formData);
      setTasks([response.data.task, ...tasks]);
      setShowModal(false);
      resetForm();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create task');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      project: '',
      dueDate: '',
      priority: 'Medium',
      status: 'To Do'
    });
  };

  const updateTaskStatus = async (id, newStatus) => {
    try {
      const response = await axios.put(`${process.env.REACT_APP_API_URL}/tasks/${id}`, { status: newStatus });
      setTasks(tasks.map(task => task._id === id ? response.data.task : task));
    } catch (error) {
      setError('Failed to update task status');
    }
  };

  const deleteTask = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await axios.delete(`${process.env.REACT_APP_API_URL}/tasks/${id}`);
        setTasks(tasks.filter(task => task._id !== id));
      } catch (error) {
        setError('Failed to delete task');
      }
    }
  };

  const getPriorityColor = (priority) => {
    const colors = { 
      'Low': 'success', 
      'Medium': 'warning', 
      'High': 'danger', 
      'Urgent': 'dark' 
    };
    return colors[priority] || 'secondary';
  };

  const getStatusColor = (status) => {
    const colors = { 
      'To Do': 'secondary', 
      'In Progress': 'primary', 
      'Review': 'info', 
      'Completed': 'success' 
    };
    return colors[status] || 'secondary';
  };

  const getPriorityIcon = (priority) => {
    const icons = {
      'Low': '🟢',
      'Medium': '🟡',
      'High': '🔴',
      'Urgent': '⚡'
    };
    return icons[priority] || '🟡';
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Tasks ✅</h2>
          <p className="text-muted">Manage and track your project tasks</p>
        </div>
        <Button onClick={() => setShowModal(true)} variant="primary">
          + New Task
        </Button>
      </div>

      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}

      {tasks.length === 0 ? (
        <Card className="text-center p-5 bg-light">
          <Card.Body>
            <h4 className="text-muted">No Tasks Yet</h4>
            <p className="text-muted">Create tasks to start tracking your work</p>
            <Button variant="primary" onClick={() => setShowModal(true)}>
              Create Your First Task
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <Row>
          {tasks.map(task => (
            <Col md={6} lg={4} key={task._id} className="mb-4">
              <Card className="shadow-sm h-100 border-0 card-hover">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <Card.Title className="mb-0 h5">{task.title}</Card.Title>
                    <div>
                      <Badge bg={getPriorityColor(task.priority)} className="me-1">
                        {getPriorityIcon(task.priority)} {task.priority}
                      </Badge>
                    </div>
                  </div>
                  
                  <Card.Text className="text-muted small">
                    {task.description.length > 100 
                      ? task.description.substring(0, 100) + '...' 
                      : task.description}
                  </Card.Text>
                  
                  <div className="mt-3">
                    <div className="mb-2">
                      <small className="text-muted">
                        📁 Project: <strong>{task.project?.name}</strong>
                      </small>
                    </div>
                    <div className="mb-2">
                      <small className="text-muted">
                        👤 Assigned to: {task.assignedTo?.name || 'Unassigned'}
                      </small>
                    </div>
                    {task.dueDate && (
                      <div className="mb-2">
                        <small className="text-muted">
                          📅 Due: {new Date(task.dueDate).toLocaleDateString()}
                        </small>
                      </div>
                    )}
                    <div className="mb-2">
                      <small className="text-muted">
                        🕒 Created: {new Date(task.createdAt).toLocaleDateString()}
                      </small>
                    </div>
                  </div>
                </Card.Body>
                
                <Card.Footer className="bg-white border-0">
                  <div className="d-flex justify-content-between align-items-center">
                    <Form.Select 
                      size="sm" 
                      value={task.status}
                      onChange={(e) => updateTaskStatus(task._id, e.target.value)}
                      style={{ width: 'auto' }}
                    >
                      <option>To Do</option>
                      <option>In Progress</option>
                      <option>Review</option>
                      <option>Completed</option>
                    </Form.Select>
                    
                    <Button 
                      variant="outline-danger" 
                      size="sm"
                      onClick={() => deleteTask(task._id)}
                    >
                      Delete
                    </Button>
                  </div>
                </Card.Footer>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Create Task Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>Create New Task</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Task Title *</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter task title"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Description *</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Describe the task"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                required
              />
            </Form.Group>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Project *</Form.Label>
                  <Form.Select 
                    required 
                    value={formData.project} 
                    onChange={(e) => setFormData({...formData, project: e.target.value})}
                  >
                    <option value="">Select Project</option>
                    {projects.map(project => (
                      <option key={project._id} value={project._id}>
                        {project.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Priority</Form.Label>
                  <Form.Select
                    value={formData.priority}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Urgent</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                  >
                    <option>To Do</option>
                    <option>In Progress</option>
                    <option>Review</option>
                    <option>Completed</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Due Date</Form.Label>
                  <Form.Control
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Create Task
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Tasks;