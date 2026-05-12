import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../utils/api';

const initialForm = {
  name: '',
  aadhar: '',
  phone: '',
  email: '',
  village: '',
  sector: '',
  reason: '',
};

export default function RegisterPage({ notify }) {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const validate = () => {
    if (!form.name || form.name.length < 2) return 'Please enter full name.';
    if (!/^\d{12}$/.test(form.aadhar)) return 'Aadhar must be exactly 12 digits.';
    if (!/^[6-9]\d{9}$/.test(form.phone)) return 'Enter valid 10-digit phone number.';
    if (!form.village) return 'Village is required.';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) return 'Enter valid email address.';
    return '';
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    const validationError = validate();

    if (validationError) {
      setMessage(`❌ ${validationError}`);
      return;
    }

    setLoading(true);
    try {
      await apiFetch('/registration-requests/submit', {
        method: 'POST',
        body: JSON.stringify(form),
      });

      setMessage('✅ Registration request submitted successfully. Admin will review your details.');
      notify('Registration request submitted', 'success');
      setForm(initialForm);
    } catch (err) {
      setMessage(`❌ ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrap-sm">
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">📋 Register as Villager</div>
            <div className="card-sub">Submit your details for admin approval</div>
          </div>
          <Link to="/login" className="btn btn-ghost btn-sm">Back to Login</Link>
        </div>
        <div className="card-body">
          <form onSubmit={onSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-control" value={form.name} onChange={(e) => update('name', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Aadhar *</label>
                <input className="form-control" value={form.aadhar} maxLength={12} onChange={(e) => update('aadhar', e.target.value.trim())} />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Phone *</label>
                <input className="form-control" value={form.phone} maxLength={10} onChange={(e) => update('phone', e.target.value.trim())} />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-control" value={form.email} onChange={(e) => update('email', e.target.value.trim())} />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Village *</label>
                <input className="form-control" value={form.village} onChange={(e) => update('village', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Sector</label>
                <input className="form-control" value={form.sector} onChange={(e) => update('sector', e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Reason</label>
              <textarea className="form-control" value={form.reason} onChange={(e) => update('reason', e.target.value)} />
            </div>

            {message ? <div className={`status-msg ${message.startsWith('✅') ? 'ok' : 'bad'}`}>{message}</div> : null}

            <button className="btn btn-primary btn-full" disabled={loading} type="submit">
              {loading ? '⏳ Submitting...' : '📨 Submit Registration Request'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
