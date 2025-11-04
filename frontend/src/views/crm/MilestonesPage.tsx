import { useEffect, useState } from 'react';
import { api } from '../../shared/api.ts';
import { useAuthStore } from '../../store/auth.ts';
import { Card } from '../../shared/ui/Card.tsx';
import { Button } from '../../shared/ui/Button.tsx';
import { Input } from '../../shared/ui/Input.tsx';
import { Badge } from '../../shared/ui/Badge.tsx';
import { useToastStore } from '../../store/toast.ts';

type Project = {
  id: string;
  name: string;
  managerId: string;
  milestones: Array<{
    id: string;
    name: string;
    description: string;
    dueDate: string;
    status: string;
    completedAt?: string;
  }>;
};

type NewMilestone = {
  name: string;
  description: string;
  dueDate: string;
};

export default function MilestonesPage() {
  const { role, userEmail } = useAuthStore();
  const { addToast } = useToastStore();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [newMilestone, setNewMilestone] = useState<NewMilestone>({
    name: '',
    description: '',
    dueDate: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const response = await api.get('/crm/projects');
      // Filter projects to only show those managed by current user
      const userProjects = response.data.filter((project: Project) => 
        project.managerId === userEmail || role === 'ADMIN'
      );
      setProjects(userProjects);
    } catch (error) {
      addToast('Failed to load projects', 'error');
    }
  };

  const createMilestone = async () => {
    if (!selectedProject || !newMilestone.name.trim()) {
      addToast('Please select a project and enter milestone name', 'error');
      return;
    }

    setLoading(true);
    try {
      await api.post(`/crm/projects/${selectedProject}/milestones`, newMilestone);
      setNewMilestone({ name: '', description: '', dueDate: '' });
      await loadProjects();
      addToast('Milestone created successfully', 'success');
    } catch (error) {
      addToast('Failed to create milestone', 'error');
    } finally {
      setLoading(false);
    }
  };

  const updateMilestoneStatus = async (projectId: string, milestoneId: string, status: string) => {
    try {
      await api.put(`/crm/projects/${projectId}/milestones/${milestoneId}`, { status });
      await loadProjects();
      addToast('Milestone status updated', 'success');
    } catch (error) {
      addToast('Failed to update milestone', 'error');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'warning';
      case 'IN_PROGRESS': return 'info';
      case 'COMPLETED': return 'success';
      case 'OVERDUE': return 'danger';
      default: return 'default';
    }
  };

  const isOverdue = (dueDate: string, status: string) => {
    if (status === 'COMPLETED') return false;
    return new Date(dueDate) < new Date();
  };

  if (role !== 'PROJECT_MANAGER' && role !== 'ADMIN') {
    return (
      <div className="space-y-6">
        <Card>
          <div className="text-center py-8">
            <div className="text-gray-500 dark:text-gray-400 text-lg">🚫 Access Denied</div>
            <p className="text-gray-600 dark:text-gray-300 mt-2">Only Project Managers can manage milestones</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Project Milestones</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Track and manage project milestones</p>
        </div>
        <Badge variant="success">Project Manager</Badge>
      </div>

      <Card title="➕ Create New Milestone">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Project
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
            >
              <option value="">Select project...</option>
              {projects.map(project => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
            </select>
          </div>
          <Input
            label="Milestone Name"
            placeholder="Enter milestone name"
            value={newMilestone.name}
            onChange={(e) => setNewMilestone({ ...newMilestone, name: e.target.value })}
            required
          />
          <Input
            label="Description"
            placeholder="Enter milestone description"
            value={newMilestone.description}
            onChange={(e) => setNewMilestone({ ...newMilestone, description: e.target.value })}
          />
          <Input
            label="Due Date"
            type="date"
            value={newMilestone.dueDate}
            onChange={(e) => setNewMilestone({ ...newMilestone, dueDate: e.target.value })}
            required
          />
        </div>
        <div className="mt-4">
          <Button 
            onClick={createMilestone} 
            disabled={loading || !selectedProject || !newMilestone.name.trim()}
          >
            {loading ? 'Creating...' : 'Create Milestone'}
          </Button>
        </div>
      </Card>

      <div className="space-y-6">
        {projects.length === 0 ? (
          <Card>
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No projects found. Create a project first to manage milestones.
            </div>
          </Card>
        ) : (
          projects.map((project) => (
            <Card key={project.id} title={`📁 ${project.name}`}>
              {project.milestones.length === 0 ? (
                <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                  No milestones for this project yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {project.milestones.map((milestone) => {
                    const overdue = isOverdue(milestone.dueDate, milestone.status);
                    const currentStatus = overdue && milestone.status !== 'COMPLETED' ? 'OVERDUE' : milestone.status;
                    
                    return (
                      <div key={milestone.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <h4 className="font-medium text-gray-900 dark:text-white">{milestone.name}</h4>
                            <Badge variant={getStatusColor(currentStatus)}>{currentStatus}</Badge>
                            {overdue && milestone.status !== 'COMPLETED' && (
                              <Badge variant="danger">⚠️ Overdue</Badge>
                            )}
                          </div>
                          {milestone.description && (
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{milestone.description}</p>
                          )}
                          <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                            <span>Due: {new Date(milestone.dueDate).toLocaleDateString()}</span>
                            {milestone.completedAt && (
                              <span>Completed: {new Date(milestone.completedAt).toLocaleDateString()}</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {milestone.status === 'PENDING' && (
                            <Button
                              size="sm"
                              variant="info"
                              onClick={() => updateMilestoneStatus(project.id, milestone.id, 'IN_PROGRESS')}
                            >
                              Start
                            </Button>
                          )}
                          {milestone.status === 'IN_PROGRESS' && (
                            <Button
                              size="sm"
                              variant="success"
                              onClick={() => updateMilestoneStatus(project.id, milestone.id, 'COMPLETED')}
                            >
                              Complete
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
