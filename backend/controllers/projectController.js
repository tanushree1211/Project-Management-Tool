const Project = require('../models/Project');
const User = require('../models/User');

const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { projectManager: req.user.id },
        { teamMembers: req.user.id }
      ]
    })
    .populate('projectManager', 'name email')
    .populate('teamMembers', 'name email');
    
    res.json({ success: true, projects });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('projectManager', 'name email')
      .populate('teamMembers', 'name email');
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    res.json({ success: true, project });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createProject = async (req, res) => {
  try {
    const { name, description, startDate, endDate } = req.body;
    
    const project = await Project.create({
      name,
      description,
      startDate,
      endDate,
      projectManager: req.user.id,
      teamMembers: [req.user.id]
    });
    
    const populatedProject = await Project.findById(project._id)
      .populate('projectManager', 'name email')
      .populate('teamMembers', 'name email');
    
    res.status(201).json({ success: true, project: populatedProject });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    if (project.projectManager.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('projectManager', 'name email')
     .populate('teamMembers', 'name email');
    
    res.json({ success: true, project: updatedProject });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    if (project.projectManager.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    await project.deleteOne();
    res.json({ success: true, message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addTeamMember = async (req, res) => {
  try {
    const { userId } = req.body;
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    if (project.projectManager.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only project manager can add members' });
    }
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (project.teamMembers.includes(userId)) {
      return res.status(400).json({ message: 'User already in project' });
    }
    
    project.teamMembers.push(userId);
    await project.save();
    
    const updatedProject = await Project.findById(project._id)
      .populate('projectManager', 'name email')
      .populate('teamMembers', 'name email');
    
    res.json({ success: true, project: updatedProject });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  addTeamMember
};