import { useMemo, useState } from 'react';
import { apiFetch } from '../utils/api';
import { getCurrentUser } from '../utils/auth';

const initialForm = {
  name: '',
  phone: '',
  village: '',
  category: 'Water Supply',
  title: '',
  description: '',
  priority: 'Medium',
};

export default function ComplaintPage({ notify }) {
  const user = useMemo(() => getCurrentUser(), []);
  const [form, setForm] = useState({
    ...initialForm,
    name: user?.name || '',
    village: user?.village || '',
    phone: user?.phone || '',
  });
  const [loading, setLoading] = useState(false);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.phone || !form.village || !form.title || !form.description) {
      notify('Please fill all required fields', 'error');
      return;
    }

    setLoading(true);
    try {
      await apiFetch('/complaints', {
        method: 'POST',
        body: JSON.stringify(form),
      });

      notify('Complaint submitted successfully', 'success');
      setForm((prev) => ({ ...initialForm, name: prev.name, phone: prev.phone, village: prev.village }));
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrap-sm">
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">📣 File Complaint</div>
            <div className="card-sub">Report any village issue for quick action</div>
          </div>
        </div>

        <div className="card-body">
          <form onSubmit={onSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Name *</label>
                <input className="form-control" value={form.name} onChange={(e) => update('name', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone *</label>
                <input className="form-control" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Village *</label>
              <input className="form-control" value={form.village} onChange={(e) => update('village', e.target.value)} />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select className="form-control" value={form.category} onChange={(e) => update('category', e.target.value)}>
                  {['Water Supply', 'Electricity', 'Road Damage', 'Sanitation / Drainage', 'School / Education', 'Health Centre', 'Street Lights', 'Other'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Priority *</label>
                <select className="form-control" value={form.priority} onChange={(e) => update('priority', e.target.value)}>
                  {['Low', 'Medium', 'High', 'Critical'].map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Title *</label>
              <input className="form-control" value={form.title} onChange={(e) => update('title', e.target.value)} placeholder="Issue title (6-120 chars)" />
            </div>

            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea className="form-control" rows={6} value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="Describe issue in detail (20-1000 chars)" />
            </div>

            <button className="btn btn-terra btn-full" type="submit" disabled={loading}>
              {loading ? '⏳ Submitting...' : '📨 Submit Complaint'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
