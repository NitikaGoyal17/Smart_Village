import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../utils/api';

export default function ComplaintsListPage({ notify }) {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const loadComplaints = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/complaints');
      setComplaints(data.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return complaints.filter((c) => {
      return (
        !q ||
        c.complaintId?.toLowerCase().includes(q) ||
        c.title?.toLowerCase().includes(q) ||
        c.category?.toLowerCase().includes(q) ||
        c.village?.toLowerCase().includes(q)
      );
    });
  }, [complaints, search]);

  return (
    <div className="page-wrap">
      <div className="card mb-20">
        <div className="card-header">
          <div>
            <div className="card-title">🧾 Complaints List</div>
            <div className="card-sub">Track all registered complaints</div>
          </div>
          <div className="row-actions">
            <input
              className="form-control compact"
              placeholder="Search complaints"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="btn btn-terra btn-sm" onClick={loadComplaints}>🔄 Refresh</button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          {loading ? <div className="muted">Loading complaints...</div> : null}
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Village</th>
                  <th>Priority</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c._id}>
                    <td>{c.complaintId || '—'}</td>
                    <td><strong>{c.title}</strong></td>
                    <td>{c.category}</td>
                    <td>{c.village}</td>
                    <td>{c.priority}</td>
                    <td><span className={`badge ${c.status === 'Resolved' ? 'g' : c.status === 'Pending' ? 'gd' : 't'}`}>{c.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!filtered.length ? <div className="muted mt-12">No complaints found.</div> : null}
        </div>
      </div>
    </div>
  );
}
