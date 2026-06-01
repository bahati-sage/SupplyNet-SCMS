import { useState, useEffect, useCallback } from 'react';
import { supplierAPI } from '../services/api';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import { toast } from 'react-toastify';

const initialForm = { supplierCode: '', supplierName: '', telephone: '', address: '', email: '' };

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const fetchSuppliers = useCallback(async () => {
    try {
      const res = await supplierAPI.getAll({ search });
      setSuppliers(res.data.data);
    } catch {
      setSuppliers([]);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { fetchSuppliers(); }, [fetchSuppliers]);

  const validate = () => {
    const errs = {};
    if (!form.supplierCode.trim()) errs.supplierCode = 'Supplier code is required';
    if (!form.supplierName.trim()) errs.supplierName = 'Supplier name is required';
    if (!/^[A-Za-z\s]+$/.test(form.supplierName.trim())) errs.supplierName = 'Name should contain only letters';
    const phoneRegex = /^(\+2507[2389]\d{7}|07[2389]\d{7})$/;
    if (!phoneRegex.test(form.telephone.trim())) errs.telephone = 'Invalid Rwanda phone number';
    if (!form.address.trim()) errs.address = 'Address is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Invalid email format';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await supplierAPI.create(form);
      setSuppliers([res.data.data, ...suppliers]);
      setModalOpen(false);
      setForm(initialForm);
      setErrors({});
      toast.success('Supplier added successfully');
    } catch {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Suppliers</h1>
          <p className="text-sm text-surface-500">Manage your suppliers</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary">+ Add Supplier</button>
      </div>

      <div className="card mb-6">
        <input type="text" className="input-field" placeholder="Search by name, code or email..."
          value={search} onChange={(e) => { setSearch(e.target.value); setLoading(true); }} />
      </div>

      {loading ? <Loader /> : suppliers.length === 0 ? (
        <EmptyState title="No suppliers found" description="Add your first supplier to get started."
          action={<button onClick={() => setModalOpen(true)} className="btn-primary">+ Add Supplier</button>} />
      ) : (
        <div className="card p-0 overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Code</th>
                <th className="table-header">Name</th>
                <th className="table-header">Telephone</th>
                <th className="table-header">Email</th>
                <th className="table-header">Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-200">
              {suppliers.map((s) => (
                <tr key={s._id} className="hover:bg-surface-50">
                  <td className="table-cell font-medium">{s.supplierCode}</td>
                  <td className="table-cell">{s.supplierName}</td>
                  <td className="table-cell">{s.telephone}</td>
                  <td className="table-cell text-surface-500">{s.email}</td>
                  <td className="table-cell text-surface-500">{s.address}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Supplier">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Supplier Code</label>
            <input type="text" className="input-field" placeholder="e.g., SUP-001"
              value={form.supplierCode} onChange={(e) => setForm({ ...form, supplierCode: e.target.value })} />
            {errors.supplierCode && <p className="text-red-500 text-xs mt-1">{errors.supplierCode}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Supplier Name</label>
            <input type="text" className="input-field" placeholder="Enter supplier name"
              value={form.supplierName} onChange={(e) => setForm({ ...form, supplierName: e.target.value })} />
            {errors.supplierName && <p className="text-red-500 text-xs mt-1">{errors.supplierName}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Telephone</label>
            <input type="text" className="input-field" placeholder="e.g., 078XXXXXXX or +25078XXXXXXX"
              value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} />
            {errors.telephone && <p className="text-red-500 text-xs mt-1">{errors.telephone}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Email</label>
            <input type="email" className="input-field" placeholder="Enter email"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Address</label>
            <input type="text" className="input-field" placeholder="Enter address"
              value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary flex items-center gap-2">
              {submitting && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />}
              Save Supplier
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Suppliers;
