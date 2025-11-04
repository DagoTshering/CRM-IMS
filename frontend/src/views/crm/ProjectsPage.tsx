import { useEffect, useMemo, useState } from 'react';
import { api } from '../../shared/api.ts';
import { Card } from '../../shared/ui/Card.tsx';
import { Button } from '../../shared/ui/Button.tsx';
import { Input } from '../../shared/ui/Input.tsx';
import { Badge } from '../../shared/ui/Badge.tsx';
import { useToastStore } from '../../store/toast.ts';
import { useNavigate } from 'react-router-dom';

type Project = { 
  id: string; 
  name: string; 
  milestones: Milestone[];
  opportunity?: { id: string; title: string; name?: string; };
};

type Lead = { id:string; title:string; name?:string; status:string; customerId?:string; };

type Milestone = { 
  id: string;
  title: string; 
  dueDate?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'DONE';
  description?: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
};

export default function ProjectsPage() {
  const { addToast } = useToastStore();
  const navigate = useNavigate();

  const [projects, setProjects] = useState<Project[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [newProjectName, setNewProjectName] = useState('');
  const [selectedLeadId, setSelectedLeadId] = useState('');
  const [creating, setCreating] = useState(false);

  const [milestoneProjectId, setMilestoneProjectId] = useState('');
  const [milestone, setMilestone] = useState<Milestone>({ 
    title: '', 
    description: '', 
    dueDate: '', 
    status: 'PENDING', 
    priority: 'MEDIUM' 
  });
  const [addingMilestone, setAddingMilestone] = useState(false);
  const [showMilestoneForm, setShowMilestoneForm] = useState(false);

  const load = async () => {
    const [p, l] = await Promise.all([
      api.get('/crm/projects'),
      api.get('/crm/leads'),
    ]);
    setProjects(p.data);
    setLeads(l.data);
  };

  useEffect(() => { load().catch(()=>{}); }, []);

  const convertedLeads = useMemo(
    () => leads.filter(l => String(l.status).toUpperCase()==='CONVERTED' && !!l.customerId),
    [leads]
  );

  const createProject = async () => {
    if (!newProjectName.trim()) { addToast('Project name is required', 'error'); return; }
    if (!selectedLeadId) { addToast('Select a converted opportunity to link', 'error'); return; }
    setCreating(true);
    try {
      await api.post('/crm/projects', { name: newProjectName, opportunityId: selectedLeadId });
      setNewProjectName('');
      setSelectedLeadId('');
      addToast('Project created', 'success');
      await load();
    } catch {
      addToast('Failed to create project', 'error');
    } finally {
      setCreating(false);
    }
  };

  const addQuickMilestone = async () => {
    if (!milestoneProjectId) { addToast('Choose a project', 'error'); return; }
    if (!milestone.title.trim()) { addToast('Milestone title required', 'error'); return; }
    setAddingMilestone(true);
    try {
      await api.post(`/crm/projects/${milestoneProjectId}/milestones`, {
        title: milestone.title,
        description: milestone.description,
        dueDate: milestone.dueDate || undefined,
        status: milestone.status,
        priority: milestone.priority,
      });
      setMilestone({ title: '', description: '', dueDate: '', status: 'PENDING', priority: 'MEDIUM' });
      setShowMilestoneForm(false);
      addToast('Milestone added', 'success');
      await load();
    } catch {
      addToast('Failed to add milestone', 'error');
    } finally {
      setAddingMilestone(false);
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'No date';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DONE': return 'success';
      case 'IN_PROGRESS': return 'info';
      default: return 'secondary';
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'HIGH': return 'danger';
      case 'MEDIUM': return 'warning';
      case 'LOW': return 'info';
      default: return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Projects</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Create projects from converted opportunities, manage milestones, and request assets</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={()=>setShowMilestoneForm(!showMilestoneForm)}>
            {showMilestoneForm ? '❌ Cancel' : '➕ Add Milestone'}
          </Button>
          <Button variant="primary" onClick={()=>navigate('/ims/request-assets')}>📦 Request Assets</Button>
        </div>
      </div>

      <Card title="🎯 New Opportunity → Project">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input label="Project Name" placeholder="e.g. Acme CRM Rollout" value={newProjectName} onChange={(e)=>setNewProjectName(e.target.value)} />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Converted Opportunity</label>
            <select className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" value={selectedLeadId} onChange={(e)=>setSelectedLeadId(e.target.value)}>
              <option value="">Select converted lead...</option>
              {convertedLeads.map(l => (
                <option key={l.id} value={l.id}>{l.name || l.title}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <Button onClick={createProject} disabled={creating}>{creating ? 'Creating...' : 'Create Project'}</Button>
          </div>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Projects are linked to the selected converted opportunity for full traceability.</p>
      </Card>

      {showMilestoneForm && (
        <Card title="🧱 Add Milestone">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Choose Project:</label>
              <select className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" value={milestoneProjectId} onChange={(e)=>setMilestoneProjectId(e.target.value)}>
                <option value="">Choose project...</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <Input label="Milestone Name:" placeholder="e.g. Design Approval" value={milestone.title} onChange={(e)=>setMilestone({ ...milestone, title: e.target.value })} />
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description:</label>
              <textarea className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" rows={3} value={milestone.description || ''} onChange={(e)=>setMilestone({ ...milestone, description: e.target.value })} />
            </div>
            <Input label="Due Date:" type="date" value={milestone.dueDate || ''} onChange={(e)=>setMilestone({ ...milestone, dueDate: e.target.value })} />
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status:</label>
              <select className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" value={milestone.status} onChange={(e)=>setMilestone({ ...milestone, status: e.target.value as any })}>
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Priority:</label>
              <select className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" value={milestone.priority || 'MEDIUM'} onChange={(e)=>setMilestone({ ...milestone, priority: e.target.value as any })}>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button variant="secondary" onClick={()=>setShowMilestoneForm(false)}>Cancel</Button>
            <Button onClick={addQuickMilestone} disabled={addingMilestone}>{addingMilestone ? 'Saving...' : 'Save Milestone'}</Button>
          </div>
        </Card>
      )}

      <Card title="📁 All Projects">
        <div className="space-y-6">
          {projects.map(project => (
            <div key={project.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{project.name}</h3>
                {project.opportunity && (
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    From: {project.opportunity.name || project.opportunity.title}
                  </span>
                )}
              </div>
              
              {project.milestones && project.milestones.length > 0 ? (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Milestones:</h4>
                  <div className="space-y-2">
                    {project.milestones.map((milestone, index) => (
                      <div key={milestone.id} className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{index + 1}.</span>
                          <span className="font-medium text-gray-900 dark:text-white">{milestone.title}</span>
                          {milestone.description && (
                            <span className="text-sm text-gray-600 dark:text-gray-400">- {milestone.description}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            Due: {formatDate(milestone.dueDate)}
                          </span>
                          <Badge variant={getStatusColor(milestone.status)}>
                            {milestone.status.replace('_', ' ')}
                          </Badge>
                          <Badge variant={getPriorityColor(milestone.priority)}>
                            {milestone.priority || 'Medium'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400 italic">No milestones yet</p>
              )}
            </div>
          ))}
          
          {projects.length === 0 && (
            <p className="text-center text-gray-500 dark:text-gray-400 py-8">No projects created yet</p>
          )}
        </div>
      </Card>
    </div>
  );
}


