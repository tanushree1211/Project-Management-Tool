import React, { useState, useEffect } from 'react';
import {
  Button,
  Modal,
  Form,
  Card,
  Row,
  Col,
  Alert,
  Spinner,
  Badge
} from 'react-bootstrap';
import axios from 'axios';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);

  // NEW STATES
  const [editModal, setEditModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    status: 'Planning'
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL}/projects`
      );

      setProjects(response.data.projects);
    } catch (error) {
      setError('Failed to load projects');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // CREATE PROJECT
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/projects`,
        formData
      );

      setProjects([response.data.project, ...projects]);

      setShowModal(false);

      setFormData({
        name: '',
        description: '',
        startDate: '',
        endDate: '',
        status: 'Planning'
      });

    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create project');
    }
  };

  // DELETE PROJECT
  const deleteProject = async (id) => {
    if (
      window.confirm(
        'Are you sure you want to delete this project?'
      )
    ) {
      try {
        await axios.delete(
          `${process.env.REACT_APP_API_URL}/projects/${id}`
        );

        setProjects(
          projects.filter(project => project._id !== id)
        );

      } catch (error) {
        setError('Failed to delete project');
      }
    }
  };

  // OPEN EDIT MODAL
  const editProject = (project) => {
    setSelectedProject(project);

    setFormData({
      name: project.name,
      description: project.description,
      startDate: project.startDate
        ? project.startDate.split('T')[0]
        : '',
      endDate: project.endDate
        ? project.endDate.split('T')[0]
        : '',
      status: project.status
    });

    setEditModal(true);
  };

  // UPDATE PROJECT
  const updateProject = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.put(
        `${process.env.REACT_APP_API_URL}/projects/${selectedProject._id}`,
        formData
      );

      setProjects(
        projects.map(project =>
          project._id === selectedProject._id
            ? response.data.project
            : project
        )
      );

      setEditModal(false);

      setFormData({
        name: '',
        description: '',
        startDate: '',
        endDate: '',
        status: 'Planning'
      });

    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update project');
    }
  };

  // STATUS COLOR
  const getStatusColor = (status) => {
    const colors = {
      Planning: 'secondary',
      Active: 'success',
      'On Hold': 'warning',
      Completed: 'info'
    };

    return colors[status] || 'secondary';
  };

  // STATUS ICON
  const getStatusIcon = (status) => {
    const icons = {
      Planning: '📋',
      Active: '🚀',
      'On Hold': '⏸️',
      Completed: '✅'
    };

    return icons[status] || '📌';
  };

  // LOADING
  if (loading) {
    return (
      <div className="loading-spinner">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <div>

      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Projects 🚀</h2>
          <p className="text-muted">
            Manage all your projects in one place
          </p>
        </div>

        <Button
          onClick={() => setShowModal(true)}
          variant="primary"
        >
          + New Project
        </Button>
      </div>

      {/* ERROR */}
      {error && (
        <Alert
          variant="danger"
          dismissible
          onClose={() => setError('')}
        >
          {error}
        </Alert>
      )}

      {/* NO PROJECTS */}
      {projects.length === 0 ? (
        <Card className="text-center p-5 bg-light">
          <Card.Body>
            <h4 className="text-muted">No Projects Yet</h4>

            <p className="text-muted">
              Click the button below to create your first project
            </p>

            <Button
              variant="primary"
              onClick={() => setShowModal(true)}
            >
              Create Your First Project
            </Button>
          </Card.Body>
        </Card>
      ) : (

        // PROJECT LIST
        <Row>
          {projects.map(project => (
            <Col md={6} lg={4} key={project._id} className="mb-4">

              <Card className="shadow-sm h-100 border-0 card-hover">

                <Card.Body>

                  {/* TITLE */}
                  <div className="d-flex justify-content-between align-items-start mb-3">

                    <Card.Title className="mb-0">
                      {project.name}
                    </Card.Title>

                    <Badge bg={getStatusColor(project.status)}>
                      {getStatusIcon(project.status)} {project.status}
                    </Badge>

                  </div>

                  {/* DESCRIPTION */}
                  <Card.Text className="text-muted small">
                    {project.description.length > 120
                      ? project.description.substring(0, 120) + '...'
                      : project.description}
                  </Card.Text>

                  {/* DETAILS */}
                  <div className="mt-3">

                    <div className="mb-2">
                      <small className="text-muted">
                        📅 Started:
                        {' '}
                        {project.startDate
                          ? new Date(project.startDate).toLocaleDateString()
                          : 'Not set'}
                      </small>
                    </div>

                    <div className="mb-2">
                      <small className="text-muted">
                        👥 Team Members:
                        {' '}
                        {project.teamMembers?.length || 1}
                      </small>
                    </div>

                    <div className="mb-2">
                      <small className="text-muted">
                        👤 Manager:
                        {' '}
                        {project.projectManager?.name || 'N/A'}
                      </small>
                    </div>

                  </div>

                </Card.Body>

                {/* FOOTER */}
                <Card.Footer className="bg-white border-0 d-flex gap-2">

                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={() => editProject(project)}
                  >
                    Edit
                  </Button>

                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => deleteProject(project._id)}
                  >
                    Delete
                  </Button>

                </Card.Footer>

              </Card>

            </Col>
          ))}
        </Row>
      )}

      {/* CREATE PROJECT MODAL */}
      <Modal
        show={showModal}
        onHide={() => setShowModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Create New Project</Modal.Title>
        </Modal.Header>

        <Form onSubmit={handleSubmit}>

          <Modal.Body>

            <Form.Group className="mb-3">
              <Form.Label>Project Name *</Form.Label>

              <Form.Control
                type="text"
                placeholder="Enter project name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name: e.target.value
                  })
                }
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description *</Form.Label>

              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Describe your project"
                value={formData.description}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    description: e.target.value
                  })
                }
                required
              />
            </Form.Group>

            <Row>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Start Date</Form.Label>

                  <Form.Control
                    type="date"
                    value={formData.startDate}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        startDate: e.target.value
                      })
                    }
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>End Date</Form.Label>

                  <Form.Control
                    type="date"
                    value={formData.endDate}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        endDate: e.target.value
                      })
                    }
                  />
                </Form.Group>
              </Col>

            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>

              <Form.Select
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value
                  })
                }
              >
                <option>Planning</option>
                <option>Active</option>
                <option>On Hold</option>
                <option>Completed</option>
              </Form.Select>

            </Form.Group>

          </Modal.Body>

          <Modal.Footer>

            <Button
              variant="secondary"
              onClick={() => setShowModal(false)}
            >
              Cancel
            </Button>

            <Button variant="primary" type="submit">
              Create Project
            </Button>

          </Modal.Footer>

        </Form>
      </Modal>

      {/* EDIT PROJECT MODAL */}
      <Modal
        show={editModal}
        onHide={() => setEditModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Edit Project</Modal.Title>
        </Modal.Header>

        <Form onSubmit={updateProject}>

          <Modal.Body>

            <Form.Group className="mb-3">
              <Form.Label>Project Name</Form.Label>

              <Form.Control
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name: e.target.value
                  })
                }
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>

              <Form.Control
                as="textarea"
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    description: e.target.value
                  })
                }
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>

              <Form.Select
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value
                  })
                }
              >
                <option>Planning</option>
                <option>Active</option>
                <option>On Hold</option>
                <option>Completed</option>
              </Form.Select>

            </Form.Group>

          </Modal.Body>

          <Modal.Footer>

            <Button
              variant="secondary"
              onClick={() => setEditModal(false)}
            >
              Cancel
            </Button>

            <Button variant="primary" type="submit">
              Update Project
            </Button>

          </Modal.Footer>

        </Form>
      </Modal>

    </div>
  );
};

export default Projects;