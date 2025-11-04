import { useEffect, useState } from 'react';
import { api } from '../../shared/api.ts';
import { useAuthStore } from '../../store/auth.ts';
import { Card } from '../../shared/ui/Card.tsx';
import { Button } from '../../shared/ui/Button.tsx';
import { Input } from '../../shared/ui/Input.tsx';
import { Badge } from '../../shared/ui/Badge.tsx';
import { useToastStore } from '../../store/toast.ts';

type Asset = { id: string; name: string; sku: string; quantity: number; reorderLevel: number };
type Project = { id: string; name: string; managerId: string };
type RequestItem = { assetId: string; quantity: number; assetName: string; availableStock: number };

export default function AssetRequestPage() {
  const { role, userEmail } = useAuthStore();
  const { addToast } = useToastStore();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [requestItems, setRequestItems] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [assetsRes, projectsRes] = await Promise.all([
          api.get('/ims/assets'),
          api.get('/crm/projects')
        ]);
        setAssets(assetsRes.data);
        // Filter projects to only show those managed by current user
        const userProjects = projectsRes.data.filter((project: Project) => 
          project.managerId === userEmail || role === 'ADMIN'
        );
        setProjects(userProjects);
      } catch (error) {
        addToast('Failed to load data', 'error');
      }
    };
    loadData();
  }, [addToast, userEmail, role]);

  const addItem = () => {
    setRequestItems([...requestItems, { assetId: '', quantity: 1, assetName: '', availableStock: 0 }]);
  };

  const updateItem = (index: number, field: keyof RequestItem, value: string | number) => {
    const updated = [...requestItems];
    updated[index] = { ...updated[index], [field]: value };
    
    // Update asset name and available stock when asset is selected
    if (field === 'assetId') {
      const selectedAsset = assets.find(a => a.id === value);
      if (selectedAsset) {
        updated[index].assetName = selectedAsset.name;
        updated[index].availableStock = selectedAsset.quantity;
      }
    }
    
    setRequestItems(updated);
  };

  const removeItem = (index: number) => {
    setRequestItems(requestItems.filter((_, i) => i !== index));
  };

  const submitRequest = async () => {
    if (!selectedProject || requestItems.length === 0) {
      addToast('Please select a project and add at least one asset', 'error');
      return;
    }

    // Validate quantities
    const invalidItems = requestItems.filter(item => 
      !item.assetId || item.quantity <= 0 || item.quantity > item.availableStock
    );
    
    if (invalidItems.length > 0) {
      addToast('Please check quantities - cannot exceed available stock', 'error');
      return;
    }

    setLoading(true);
    try {
      await api.post(`/ims/projects/${selectedProject}/asset-requests`, {
        items: requestItems.map(item => ({
          assetId: item.assetId,
          quantity: item.quantity
        }))
      });
      setSelectedProject('');
      setRequestItems([]);
      addToast('Asset request submitted successfully! Inventory Manager will review it.', 'success');
    } catch (error) {
      addToast('Failed to submit request', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (role !== 'PROJECT_MANAGER') {
    return (
      <div className="space-y-6">
        <Card>
          <div className="text-center py-8">
            <div className="text-gray-500 dark:text-gray-400 text-lg">🚫 Access Denied</div>
            <p className="text-gray-600 dark:text-gray-300 mt-2">Only Project Managers can request assets</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Request Assets</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Request assets for your projects</p>
        </div>
        <Badge variant="success">Project Manager</Badge>
      </div>

      <Card title="📋 New Asset Request">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select Project
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
            >
              <option value="">Choose a project...</option>
              {projects.map(project => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Request Items</h3>
              <Button onClick={addItem} size="sm">+ Add Item</Button>
            </div>

            {requestItems.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No items added yet. Click "Add Item" to get started.
              </div>
            ) : (
              <div className="space-y-4">
                {requestItems.map((item, index) => (
                  <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex-1">
                      <select
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={item.assetId}
                        onChange={(e) => updateItem(index, 'assetId', e.target.value)}
                      >
                        <option value="">Select asset...</option>
                        {assets.map(asset => (
                          <option key={asset.id} value={asset.id}>
                            {asset.name} ({asset.sku}) - Stock: {asset.quantity}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="w-24">
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                        placeholder="Qty"
                      />
                    </div>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => removeItem(index)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-4">
            <Button
              variant="secondary"
              onClick={() => {
                setSelectedProject('');
                setRequestItems([]);
              }}
            >
              Clear
            </Button>
            <Button
              onClick={submitRequest}
              disabled={loading || !selectedProject || requestItems.length === 0}
            >
              {loading ? 'Submitting...' : 'Submit Request'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
