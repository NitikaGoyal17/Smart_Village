import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../utils/api';

export default function AdminPage({ notify }) {
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [requestStatus, setRequestStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const pendingCount = useMemo(() => requests.filter((r) => r.status === 'pending').length, [requests]);

  const loadData = async () => {
    setLoading(true);
    try {
      const userData = await apiFetch('/users?page=1&limit=100');
      setUsers(userData.data || []);

      const query = requestStatus ? `/registration-requests?status=${requestStatus}` : '/registration-requests';
      const reqData = await apiFetch(query);
      setRequests(reqData.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 15000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestStatus]);

  const filteredUsers = users.filter((u) => {
    const q = userSearch.toLowerCase();
    return !q || u.name?.toLowerCase().includes(q) || u.username?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
  });

  const approve = async (id) => {
    const password = window.prompt('Enter password for new user (min 6 chars):');
    if (!password) return;
    if (password.length < 6) {
      notify('Password must be at least 6 characters', 'error');
      return;
    }

    const adminNotes = window.prompt('Admin notes (optional):') || '';

    try {
      const result = await apiFetch(`/registration-requests/${id}/approve`, {
        method: 'POST',
        body: JSON.stringify({ password, adminNotes }),
      });
      notify(`Approved. Username: ${result.data?.username || 'check Users tab'}`, 'success');
      loadData();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const reject = async (id) => {
    const reason = window.prompt('Reason for rejection:');
    if (!reason) return;

    try {
      await apiFetch(`/registration-requests/${id}/reject`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      });
      notify('Request rejected', 'success');
      loadData();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="page-wrap">
      <div className="card mb-20">
        <div className="card-header">
          <div>
            <div className="card-title">👤 Admin Panel</div>
            <div className="card-sub">Users + registration request management</div>
          </div>
          <button className="btn btn-terra btn-sm" onClick={loadData}>🔄 Refresh</button>
        </div>
      </div>

      <div className="grid-4 mb-20">
        <div className="stat-card c-green"><div className="stat-label">Users</div><div className="stat-value">{users.length}</div></div>
        <div className="stat-card c-terra"><div className="stat-label">Pending Requests</div><div className="stat-value">{pendingCount}</div></div>
        <div className="stat-card c-gold"><div className="stat-label">Approved</div><div className="stat-value">{requests.filter((r) => r.status === 'approved').length}</div></div>
        <div className="stat-card c-sky"><div className="stat-label">Rejected</div><div className="stat-value">{requests.filter((r) => r.status === 'rejected').length}</div></div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">👥 Users</div>
            <input className="form-control compact" placeholder="Search users..." value={userSearch} onChange={(e) => setUserSearch(e.target.value)} />
          </div>
          <div className="card-body">
            {loading ? <div className="muted">Loading...</div> : null}
            <div className="list-wrap">
              {filteredUsers.map((u) => (
                <div className="list-item" key={u._id}>
                  <div>
                    <strong>{u.name}</strong>
                    <div className="muted">@{u.username} · {u.email || 'no-email'}</div>
                  </div>
                  <span className={`badge ${u.role === 'admin' ? 'gd' : 'g'}`}>{u.role}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">📝 Registration Requests</div>
            <select className="form-control compact" value={requestStatus} onChange={(e) => setRequestStatus(e.target.value)}>
              <option value="">All</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div className="card-body">
            <div className="list-wrap">
              {requests.map((r) => (
                <div className="list-item" key={r._id}>
                  <div>
                    <strong>{r.name}</strong>
                    <div className="muted">Aadhar: {r.aadhar} · {r.phone}</div>
                    <div className="muted">{r.village}{r.sector ? `, ${r.sector}` : ''}</div>
                  </div>
                  <div className="row-actions">
                    <span className={`badge ${r.status === 'pending' ? 'gd' : r.status === 'approved' ? 'g' : 't'}`}>{r.status}</span>
                    {r.status === 'pending' ? (
                      <>
                        <button className="btn btn-primary btn-sm" onClick={() => approve(r._id)}>Approve</button>
                        <button className="btn btn-terra btn-sm" onClick={() => reject(r._id)}>Reject</button>
                      </>
                    ) : null}
                  </div>
                </div>
              ))}
              {!requests.length ? <div className="muted">No requests found.</div> : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
