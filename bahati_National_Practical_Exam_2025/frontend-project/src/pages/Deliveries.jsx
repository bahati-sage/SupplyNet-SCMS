import { useState, useEffect, useCallback } from 'react';
import { deliveryAPI, shipmentAPI } from '../services/api';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import { toast } from 'react-toastify';

const statusColors = {
  'Pending': 'bg-yellow-100 text-yellow-800',
  'In Transit': 'bg-blue-100 text-blue-800',
  'Delivered': 'bg-emerald-100 text-emerald-800',
  'Cancelled': 'bg-red-100 text-red-800',
};

const initialForm = { deliveryCode: '', shipment: '', deliveryDate: '', quantityDelivered: '', deliveryStatus: 'Pending' };

const Deliveries = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [delRes, shipRes] = await Promise.all([deliveryAPI.getAll({}), shipmentAPI.getAll({})]);
        setDeliveries(delRes.data.data);
        setShipments(shipRes.data.data.filter(s => s.shipmentStatus !== 'Cancelled' && s.shipmentStatus !== 'Delivered'));
      } catch { /**/ }
      setLoading(false);
    };
    load();
  }, []);

  const openAdd = () => {
    setEditItem(null);
    setForm(initialForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      deliveryCode: item.deliveryCode,
      shipment: item.shipment?._id || '',
      deliveryDate: item.deliveryDate ? item.deliveryDate.slice(0, 10) : '',
      quantityDelivered: item.quantityDelivered,
      deliveryStatus: item.deliveryStatus,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editItem) {
        const res = await deliveryAPI.update(editItem._id, form);
        setDeliveries(deliveries.map(d => d._id === editItem._id ? res.data.data : d));
        toast.success('Delivery updated');
      } else {
        const res = await deliveryAPI.create(form);
        setDeliveries([res.data.data, ...deliveries]);
        toast.success('Delivery created');
      }
      setModalOpen(false);
      setEditItem(null);
    } catch {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deliveryAPI.delete(deleteTarget._id);
      setDeliveries(deliveries.filter(d => d._id !== deleteTarget._id));
      toast.success('Delivery deleted');
    } catch { /**/ }
    setDeleteTarget(null);
  };

  const getMinDate = () => {
    if (!form.shipment) return '';
    const shipment = shipments.find(s => s._id === form.shipment);
    return shipment?.shipmentDate?.slice(0, 10) || '';
  };

  const filterDeliveries = deliveries.filter(d => {
    if (search) {
      if (!d.deliveryCode.toLowerCase().includes(search.toLowerCase())) return false;
    }
    if (statusFilter && d.deliveryStatus !== statusFilter) return false;
    return true;
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Deliveries</h1>
          <p className="text-sm text-surface-500">Manage delivery records</p>
        </div>
        <button onClick={openAdd} className="btn-primary">+ Add Delivery</button>
      </div>

      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <input type="text" className="input-field" placeholder="Search by delivery code..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="input-field sm:w-48" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In Transit">In Transit</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {loading ? <Loader /> : deliveries.length === 0 ? (
        <EmptyState title="No deliveries found" description="Create your first delivery record."
          action={<button onClick={openAdd} className="btn-primary">+ Add Delivery</button>} />
      ) : (
        <div className="card p-0 overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Delivery Code</th>
                <th className="table-header">Shipment</th>
                <th className="table-header">Supplier</th>
                <th className="table-header">Date</th>
                <th className="table-header">Quantity</th>
                <th className="table-header">Status</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-200">
              {filterDeliveries.map((d) => (
                <tr key={d._id} className="hover:bg-surface-50">
                  <td className="table-cell font-medium">{d.deliveryCode}</td>
                  <td className="table-cell">{d.shipment?.shipmentNumber || 'N/A'}</td>
                  <td className="table-cell">{d.shipment?.supplier?.supplierName || 'N/A'}</td>
                  <td className="table-cell">{new Date(d.deliveryDate).toLocaleDateString()}</td>
                  <td className="table-cell">{d.quantityDelivered}</td>
                  <td className="table-cell">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[d.deliveryStatus]}`}>{d.deliveryStatus}</span>
                  </td>
                  <td className="table-cell">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(d)} className="text-primary-600 hover:text-primary-700 text-sm font-medium">Edit</button>
                      <button onClick={() => setDeleteTarget(d)} className="text-red-600 hover:text-red-700 text-sm font-medium">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditItem(null); }} title={editItem ? 'Edit Delivery' : 'Add Delivery'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Delivery Code</label>
            <input type="text" className="input-field" placeholder="e.g., DEL-001"
              value={form.deliveryCode} onChange={(e) => setForm({ ...form, deliveryCode: e.target.value })} disabled={!!editItem} />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Shipment</label>
            <select className="input-field" value={form.shipment} onChange={(e) => setForm({ ...form, shipment: e.target.value })}>
              <option value="">Select shipment</option>
              {shipments.map((s) => (
                <option key={s._id} value={s._id}>{s.shipmentNumber} - {s.destination}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Delivery Date</label>
            <input type="date" className="input-field" value={form.deliveryDate}
              onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })}
              min={getMinDate()} max={new Date().toISOString().slice(0, 10)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Quantity Delivered</label>
            <input type="number" className="input-field" placeholder="Enter quantity" min="1"
              value={form.quantityDelivered} onChange={(e) => setForm({ ...form, quantityDelivered: e.target.value })} />
          </div>
          {editItem && (
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">Status</label>
              <select className="input-field" value={form.deliveryStatus} onChange={(e) => setForm({ ...form, deliveryStatus: e.target.value })}>
                <option value="Pending">Pending</option>
                <option value="In Transit">In Transit</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => { setModalOpen(false); setEditItem(null); }} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary flex items-center gap-2">
              {submitting && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />}
              {editItem ? 'Update Delivery' : 'Save Delivery'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Confirm Delete">
        <p className="text-surface-600 mb-6">Are you sure you want to delete delivery <strong>{deleteTarget?.deliveryCode}</strong>? This action cannot be undone.</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteTarget(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="btn-danger">Delete</button>
        </div>
      </Modal>
    </div>
  );
};

export default Deliveries;
