import { useEffect, useState } from 'react';
import { api } from '../../shared/api.ts';
import { useAuthStore } from '../../store/auth.ts';
import { Card } from '../../shared/ui/Card.tsx';
import { Button } from '../../shared/ui/Button.tsx';
import { Badge } from '../../shared/ui/Badge.tsx';
import { useToastStore } from '../../store/toast.ts';

type AssetRequest = {
  id: string;
  projectId: string;
  projectName: string;
  requestedBy: string;
  status: string;
  createdAt: string;
  items: Array<{
    id: string;
    assetId: string;
    assetName: string;
    quantity: number;
    availableStock: number;
  }>;
};

export default function AssetRequestsPage() {
  const { role } = useAuthStore();
  const { addToast } = useToastStore();
  const [requests, setRequests] = useState<AssetRequest[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const response = await api.get('/ims/asset-requests');
      setRequests(response.data);
    } catch (error) {
      addToast('Failed to load asset requests', 'error');
    }
  };

  const approveRequest = async (requestId: string) => {
    setLoading(true);
    try {
      await api.post(`/ims/asset-requests/${requestId}/approve`);
      await loadRequests();
      addToast('Asset request approved and assets allocated!', 'success');
    } catch (error) {
      addToast('Failed to approve request', 'error');
    } finally {
      setLoading(false);
    }
  };

  const rejectRequest = async (requestId: string) => {
    setLoading(true);
    try {
      await api.post(`/ims/asset-requests/${requestId}/reject`);
      await loadRequests();
      addToast('Asset request rejected', 'info');
    } catch (error) {
      addToast('Failed to reject request', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'warning';
      case 'APPROVED': return 'success';
      case 'REJECTED': return 'danger';
      default: return 'default';
    }
  };

  const canApprove = (request: AssetRequest) => {
    return request.items.every(item => item.quantity <= item.availableStock);
  };

  if (role !== 'INVENTORY_MANAGER' && role !== 'ADMIN') {
    return (
      <div className="space-y-6">
        <Card>
          <div className="text-center py-8">
            <div className="text-gray-500 dark:text-gray-400 text-lg">🚫 Access Denied</div>
            <p className="text-gray-600 dark:text-gray-300 mt-2">Only Inventory Managers can review asset requests</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Asset Requests</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Review and approve asset allocation requests</p>
        </div>
        <div className="flex space-x-2">
          <Badge variant="warning">{requests.filter(r => r.status === 'PENDING').length} Pending</Badge>
          <Badge variant="success">{requests.filter(r => r.status === 'APPROVED').length} Approved</Badge>
        </div>
      </div>

      <Card title="📋 Asset Requests">
        <div className="space-y-4">
          {requests.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No asset requests found.
            </div>
          ) : (
            requests.map((request) => (
              <div key={request.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {request.projectName}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Requested by: {request.requestedBy}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Created: {new Date(request.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge variant={getStatusColor(request.status)}>{request.status}</Badge>
                    {request.status === 'PENDING' && (
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() => approveRequest(request.id)}
                          disabled={loading || !canApprove(request)}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => rejectRequest(request.id)}
                          disabled={loading}
                        >
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900 dark:text-white">Requested Assets:</h4>
                  <div className="space-y-2">
                    {request.items.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <div className="flex-1">
                          <div className="font-medium text-gray-900 dark:text-white">{item.assetName}</div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Requested: {item.quantity} | Available: {item.availableStock}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {item.quantity > item.availableStock ? (
                            <Badge variant="danger">Insufficient Stock</Badge>
                          ) : (
                            <Badge variant="success">Available</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {!canApprove(request) && request.status === 'PENDING' && (
                  <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                    <p className="text-sm text-red-700 dark:text-red-300">
                      ⚠️ Cannot approve: Some assets have insufficient stock
                    </p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
