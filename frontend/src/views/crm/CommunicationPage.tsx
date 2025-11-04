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
  communications: Array<{
    id: string;
    type: string;
    title: string;
    content: string;
    author: string;
    createdAt: string;
  }>;
};

type NewCommunication = {
  type: string;
  title: string;
  content: string;
};

export default function CommunicationPage() {
  const { role, userEmail } = useAuthStore();
  const { addToast } = useToastStore();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [newCommunication, setNewCommunication] = useState<NewCommunication>({
    type: 'NOTE',
    title: '',
    content: ''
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

  const addCommunication = async () => {
    if (!selectedProject || !newCommunication.title.trim() || !newCommunication.content.trim()) {
      addToast('Please select a project and fill in all fields', 'error');
      return;
    }

    setLoading(true);
    try {
      await api.post(`/crm/projects/${selectedProject}/communications`, newCommunication);
      setNewCommunication({ type: 'NOTE', title: '', content: '' });
      await loadProjects();
      addToast('Communication added successfully', 'success');
    } catch (error) {
      addToast('Failed to add communication', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'NOTE': return 'info';
      case 'MEETING': return 'success';
      case 'CALL': return 'warning';
      case 'EMAIL': return 'danger';
      default: return 'default';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'NOTE': return '📝';
      case 'MEETING': return '🤝';
      case 'CALL': return '📞';
      case 'EMAIL': return '📧';
      default: return '📄';
    }
  };

  if (role !== 'PROJECT_MANAGER' && role !== 'ADMIN') {
    return (
      <div className="space-y-6">
        <Card>
          <div className="text-center py-8">
            <div className="text-gray-500 dark:text-gray-400 text-lg">🚫 Access Denied</div>
            <p className="text-gray-600 dark:text-gray-300 mt-2">Only Project Managers can manage communications</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Project Communications</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Track project communications and history</p>
        </div>
        <Badge variant="success">Project Manager</Badge>
      </div>

      <Card title="➕ Add Communication">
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
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Type
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={newCommunication.type}
              onChange={(e) => setNewCommunication({ ...newCommunication, type: e.target.value })}
            >
              <option value="NOTE">📝 Note</option>
              <option value="MEETING">🤝 Meeting</option>
              <option value="CALL">📞 Call</option>
              <option value="EMAIL">📧 Email</option>
            </select>
          </div>
          <Input
            label="Title"
            placeholder="Enter communication title"
            value={newCommunication.title}
            onChange={(e) => setNewCommunication({ ...newCommunication, title: e.target.value })}
            required
          />
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Content
            </label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={4}
              placeholder="Enter communication content..."
              value={newCommunication.content}
              onChange={(e) => setNewCommunication({ ...newCommunication, content: e.target.value })}
              required
            />
          </div>
        </div>
        <div className="mt-4">
          <Button 
            onClick={addCommunication} 
            disabled={loading || !selectedProject || !newCommunication.title.trim() || !newCommunication.content.trim()}
          >
            {loading ? 'Adding...' : 'Add Communication'}
          </Button>
        </div>
      </Card>

      <div className="space-y-6">
        {projects.length === 0 ? (
          <Card>
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No projects found. Create a project first to manage communications.
            </div>
          </Card>
        ) : (
          projects.map((project) => (
            <Card key={project.id} title={`📁 ${project.name}`}>
              {project.communications.length === 0 ? (
                <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                  No communications for this project yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {project.communications
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .map((communication) => (
                    <div key={communication.id} className="border-l-4 border-blue-500 pl-4 py-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="text-lg">{getTypeIcon(communication.type)}</span>
                            <h4 className="font-medium text-gray-900 dark:text-white">{communication.title}</h4>
                            <Badge variant={getTypeColor(communication.type)}>{communication.type}</Badge>
                          </div>
                          <p className="text-gray-700 dark:text-gray-300 mb-2 whitespace-pre-wrap">
                            {communication.content}
                          </p>
                          <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                            <span>By: {communication.author}</span>
                            <span>•</span>
                            <span>{new Date(communication.createdAt).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
