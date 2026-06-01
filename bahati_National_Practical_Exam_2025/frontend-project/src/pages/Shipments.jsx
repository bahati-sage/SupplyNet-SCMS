import { useState, useEffect, useCallback } from 'react';
import { shipmentAPI, supplierAPI } from '../services/api';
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

const initialForm = { shipmentNumber: '', supplier: '', shipmentDate: '', shipmentStatus: 'Pending', destination: '' };

const Shipments = () => {
  const [shipments, setShipments] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const query = {};
      if (search) query.search = search;
      if (statusFilter) query.status = statusFilter;
      const res = await shipmentAPI.getAll(query);
      setShipments(res.data.data);
    } catch {
      setShipments([]);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const load = async () => {
      try {
        const [shipRes, supRes] = await Promise.all([shipmentAPI.getAll({}), supplierAPI.getAll({})]);
        setShipments(shipRes.data.data);
        setSuppliers(supRes.data.data);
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
      shipmentNumber: item.shipmentNumber,
      supplier: item.supplier?._id || '',
      shipmentDate: item.shipmentDate ? item.shipmentDate.slice(0, 10) : '',
      shipmentStatus: item.shipmentStatus,
      destination: item.destination,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editItem) {
        const res = await shipmentAPI.update(editItem._id, form);
        setShipments(shipments.map(s => s._id === editItem._id ? res.data.data : s));
        toast.success('Shipment updated');
      } else {
        const res = await shipmentAPI.create(form);
        setShipments([res.data.data, ...shipments]);
        toast.success('Shipment created');
      }
      setModalOpen(false);
      setEditItem(null);
    } catch {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await shipmentAPI.delete(deleteTarget._id);
      setShipments(shipments.filter(s => s._id !== deleteTarget._id));
      toast.success('Shipment deleted');
    } catch { /**/ }
    setDeleteTarget(null);
  };

  const filterShipments = shipments.filter(s => {
    if (search) {
      const q = search.toLowerCase();
      if (!s.shipmentNumber.toLowerCase().includes(q) && !s.destination.toLowerCase().includes(q)) return false;
    }
    if (statusFilter && s.shipmentStatus !== statusFilter) return false;
    return true;
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Shipments</h1>
          <p className="text-sm text-surface-500">Track and manage shipments</p>
        </div>
        <button onClick={openAdd} className="btn-primary">+ Add Shipment</button>
      </div>

      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <input type="text" className="input-field" placeholder="Search by number or destination..."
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

      {loading ? <Loader /> : shipments.length === 0 ? (
        <EmptyState title="No shipments found" description="Create your first shipment."
          action={<button onClick={openAdd} className="btn-primary">+ Add Shipment</button>} />
      ) : (
        <div className="card p-0 overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Shipment #</th>
                <th className="table-header">Supplier</th>
                <th className="table-header">Date</th>
                <th className="table-header">Destination</th>
                <th className="table-header">Status</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-200">
              {filterShipments.map((s) => (
                <tr key={s._id} className="hover:bg-surface-50">
                  <td className="table-cell font-medium">{s.shipmentNumber}</td>
                  <td className="table-cell">{s.supplier?.supplierName || 'N/A'}</td>
                  <td className="table-cell">{new Date(s.shipmentDate).toLocaleDateString()}</td>
                  <td className="table-cell">{s.destination}</td>
                  <td className="table-cell">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[s.shipmentStatus]}`}>{s.shipmentStatus}</span>
                  </td>
                  <td className="table-cell">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(s)} className="text-primary-600 hover:text-primary-700 text-sm font-medium">Edit</button>
                      <button onClick={() => setDeleteTarget(s)} className="text-red-600 hover:text-red-700 text-sm font-medium">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditItem(null); }} title={editItem ? 'Edit Shipment' : 'Add Shipment'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Shipment Number</label>
            <input type="text" className="input-field" placeholder="e.g., SHP-001"
              value={form.shipmentNumber} onChange={(e) => setForm({ ...form, shipmentNumber: e.target.value })} disabled={!!editItem} />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Supplier</label>
            <select className="input-field" value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })}>
              <option value="">Select supplier</option>
              {suppliers.map((sup) => (
                <option key={sup._id} value={sup._id}>{sup.supplierName} ({sup.supplierCode})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Shipment Date</label>
            <input type="date" className="input-field" value={form.shipmentDate}
              onChange={(e) => setForm({ ...form, shipmentDate: e.target.value })} max={new Date().toISOString().slice(0, 10)} />
          </div>
          {editItem && (
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">Status</label>
              <select className="input-field" value={form.shipmentStatus} onChange={(e) => setForm({ ...form, shipmentStatus: e.target.value })}>
                <option value="Pending">Pending</option>
                <option value="In Transit">In Transit</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Destination</label>
            <input type="text" className="input-field" placeholder="Enter destination"
              value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => { setModalOpen(false); setEditItem(null); }} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary flex items-center gap-2">
              {submitting && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />}
              {editItem ? 'Update Shipment' : 'Save Shipment'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Confirm Delete">
        <p className="text-surface-600 mb-6">Are you sure you want to delete shipment <strong>{deleteTarget?.shipmentNumber}</strong>? This action cannot be undone.</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteTarget(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="btn-danger">Delete</button>
        </div>
      </Modal>
    </div>
  );
};

export default Shipments;
