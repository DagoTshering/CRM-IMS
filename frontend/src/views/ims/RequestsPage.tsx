import { useEffect, useState } from 'react';
import { api } from '../../shared/api.ts';

type Request = { id:string; status:string; projectId:string };

export default function RequestsPage() {
  const [items, setItems] = useState<Request[]>([]);

  const load = async () => {
    try {
      const res = await api.get('/ims/asset-requests');
      setItems(res.data);
    } catch {}
  };
  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Asset Requests</h2>
      <div className="bg-white rounded shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-2">ID</th>
              <th className="text-left p-2">Project</th>
              <th className="text-left p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {items.map(r => (
              <tr key={r.id} className="border-t">
                <td className="p-2">{r.id.slice(0,8)}...</td>
                <td className="p-2">{r.projectId}</td>
                <td className="p-2">{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}


