import { useState, useEffect } from 'react';
import { supplierAPI, shipmentAPI, deliveryAPI } from '../services/api';
import StatsCard from '../components/common/StatsCard';
import Loader from '../components/common/Loader';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState({ suppliers: 0, shipments: 0, deliveries: 0, pending: 0, delivered: 0 });
  const [loading, setLoading] = useState(true);
  const [statusData, setStatusData] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [supRes, shipRes, delRes] = await Promise.all([
          supplierAPI.getAll({}),
          shipmentAPI.getAll({}),
          deliveryAPI.getAll({}),
        ]);
        const shipments = shipRes.data.data;
        const deliveries = delRes.data.data;

        setStats({
          suppliers: supRes.data.data.length,
          shipments: shipments.length,
          deliveries: deliveries.length,
          pending: shipments.filter(s => s.shipmentStatus === 'Pending' || s.shipmentStatus === 'In Transit').length,
          delivered: shipments.filter(s => s.shipmentStatus === 'Delivered').length,
        });

        const statusCounts = ['Pending', 'In Transit', 'Delivered', 'Cancelled'].map(status => ({
          name: status,
          value: shipments.filter(s => s.shipmentStatus === status).length,
        }));
        setStatusData(statusCounts);

        const recent = [...shipments.slice(0, 5), ...deliveries.slice(0, 5)]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5);
        setRecentActivity(recent);
      } catch { /**/ }
      setLoading(false);
    };
    load();
  }, []);

  const COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444'];

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-surface-900 mb-1">Dashboard</h1>
      <p className="text-sm text-surface-500 mb-6">Overview of your supply chain operations</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-6">
        <StatsCard title="Total Suppliers" value={stats.suppliers} color="primary"
          icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>} />
        <StatsCard title="Total Shipments" value={stats.shipments} color="purple"
          icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17a1 1 0 018 0H9zM9 13a1 1 0 018 0H9zM9 9a1 1 0 018 0H9z" /></svg>} />
        <StatsCard title="Total Deliveries" value={stats.deliveries} color="green"
          icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>} />
        <StatsCard title="Pending/In Transit" value={stats.pending} color="orange"
          icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
        <StatsCard title="Delivered" value={stats.delivered} color="green"
          icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <h3 className="text-sm font-semibold text-surface-700 mb-4">Shipment Status Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="text-sm font-semibold text-surface-700 mb-4">Status Overview</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3 className="text-sm font-semibold text-surface-700 mb-4">Recent Activity</h3>
        {recentActivity.length === 0 ? (
          <p className="text-sm text-surface-400">No recent activity</p>
        ) : (
          <div className="space-y-3">
            {recentActivity.map((item) => (
              <div key={item._id} className="flex items-center gap-3 text-sm">
                <div className={`w-2 h-2 rounded-full ${item.shipmentNumber ? 'bg-primary-500' : 'bg-emerald-500'}`} />
                <span className="text-surface-500">
                  {item.shipmentNumber ? `Shipment ${item.shipmentNumber}` : `Delivery ${item.deliveryCode}`}
                </span>
                <span className="text-surface-400 ml-auto">{new Date(item.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
