import { useState, useEffect } from 'react';
import { supplierAPI, shipmentAPI, deliveryAPI } from '../services/api';
import Loader from '../components/common/Loader';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const Reports = () => {
  const [period, setPeriod] = useState('daily');
  const [loading, setLoading] = useState(true);
  const [suppliers, setSuppliers] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [deliveries, setDeliveries] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [supRes, shipRes, delRes] = await Promise.all([
          supplierAPI.getAll({}),
          shipmentAPI.getAll({}),
          deliveryAPI.getAll({}),
        ]);
        setSuppliers(supRes.data.data);
        setShipments(shipRes.data.data);
        setDeliveries(delRes.data.data);
      } catch { /**/ }
      setLoading(false);
    };
    load();
  }, []);

  const getPeriodData = () => {
    const now = new Date();
    let startDate;
    if (period === 'daily') {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (period === 'weekly') {
      const day = now.getDay();
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day);
    } else {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    const periodShipments = shipments.filter(s => new Date(s.shipmentDate) >= startDate);
    const periodDeliveries = deliveries.filter(d => new Date(d.deliveryDate) >= startDate);
    const activeSuppliers = new Set(periodShipments.map(s => s.supplier?._id));

    const statusCounts = ['Pending', 'In Transit', 'Delivered', 'Cancelled'].map(status => ({
      name: status,
      value: periodShipments.filter(s => s.shipmentStatus === status).length,
    }));

    const shipmentTrend = periodShipments.reduce((acc, s) => {
      const date = new Date(s.shipmentDate).toLocaleDateString();
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});

    const trendData = Object.entries(shipmentTrend).map(([date, count]) => ({ date, shipments: count }));

    return {
      totalShipments: periodShipments.length,
      totalDeliveries: periodDeliveries.length,
      activeSuppliers: activeSuppliers.size,
      delivered: periodShipments.filter(s => s.shipmentStatus === 'Delivered').length,
      pending: periodShipments.filter(s => s.shipmentStatus === 'Pending' || s.shipmentStatus === 'In Transit').length,
      statusCounts,
      trendData,
      periodDeliveries,
    };
  };

  const exportCSV = () => {
    const data = getPeriodData();
    const csv = [
      ['Report Type', period.toUpperCase()],
      ['Total Shipments', data.totalShipments],
      ['Total Deliveries', data.totalDeliveries],
      ['Active Suppliers', data.activeSuppliers],
      ['Delivered', data.delivered],
      ['Pending/In Transit', data.pending],
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SCMS_Report_${period}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <Loader />;

  const data = getPeriodData();

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Reports</h1>
          <p className="text-sm text-surface-500">Analytics and insights</p>
        </div>
        <div className="flex gap-3">
          <div className="flex bg-surface-100 rounded-lg p-1">
            {['daily', 'weekly', 'monthly'].map((p) => (
              <button key={p} onClick={() => setPeriod(p)}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${period === p ? 'bg-white text-surface-900 shadow-sm' : 'text-surface-500 hover:text-surface-700'}`}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
          <button onClick={exportCSV} className="btn-secondary text-sm">Export CSV</button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="card">
          <p className="text-sm text-surface-500 mb-1">Total Shipments</p>
          <p className="text-2xl font-bold text-surface-900">{data.totalShipments}</p>
        </div>
        <div className="card">
          <p className="text-sm text-surface-500 mb-1">Total Deliveries</p>
          <p className="text-2xl font-bold text-surface-900">{data.totalDeliveries}</p>
        </div>
        <div className="card">
          <p className="text-sm text-surface-500 mb-1">Active Suppliers</p>
          <p className="text-2xl font-bold text-surface-900">{data.activeSuppliers}</p>
        </div>
        <div className="card">
          <p className="text-sm text-surface-500 mb-1">Delivery Rate</p>
          <p className="text-2xl font-bold text-surface-900">
            {data.totalShipments > 0 ? Math.round((data.delivered / data.totalShipments) * 100) : 0}%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <h3 className="text-sm font-semibold text-surface-700 mb-4">Shipment Status</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.statusCounts}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="text-sm font-semibold text-surface-700 mb-4">Shipment Trend</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data.trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="shipments" stroke="#2563eb" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-sm font-semibold text-surface-700 mb-4">Delivery Records</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-header">Code</th>
                  <th className="table-header">Date</th>
                  <th className="table-header">Qty</th>
                  <th className="table-header">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-200">
                {data.periodDeliveries.length === 0 ? (
                  <tr><td colSpan={4} className="text-center py-4 text-surface-400 text-sm">No delivery records</td></tr>
                ) : data.periodDeliveries.slice(0, 5).map((d) => (
                  <tr key={d._id}>
                    <td className="table-cell font-medium">{d.deliveryCode}</td>
                    <td className="table-cell">{new Date(d.deliveryDate).toLocaleDateString()}</td>
                    <td className="table-cell">{d.quantityDelivered}</td>
                    <td className="table-cell">{d.deliveryStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <h3 className="text-sm font-semibold text-surface-700 mb-4">Supplier Activity</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-header">Supplier</th>
                  <th className="table-header">Shipments</th>
                  <th className="table-header">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-200">
                {suppliers.length === 0 ? (
                  <tr><td colSpan={3} className="text-center py-4 text-surface-400 text-sm">No suppliers</td></tr>
                ) : suppliers.slice(0, 5).map((s) => {
                  const count = shipments.filter(sh => sh.supplier?._id === s._id).length;
                  return (
                    <tr key={s._id}>
                      <td className="table-cell">{s.supplierName}</td>
                      <td className="table-cell">{count}</td>
                      <td className="table-cell">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${count > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-surface-100 text-surface-500'}`}>
                          {count > 0 ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
