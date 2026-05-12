import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../utils/api';

export default function VillagersPage({ notify }) {
  const [villagers, setVillagers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const loadVillagers = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/users?role=villager&limit=200');
      setVillagers(data.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVillagers();
    const timer = setInterval(loadVillagers, 15000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return villagers.filter((v) => !q || v.name?.toLowerCase().includes(q) || v.phone?.includes(q) || v.village?.toLowerCase().includes(q));
  }, [search, villagers]);

  return (
    <div className="page-wrap">
      <div className="card mb-20">
        <div className="card-header">
          <div>
            <div className="card-title">👥 Villager Directory</div>
            <div className="card-sub">Auto-refresh every 15 seconds</div>
          </div>
          <button className="btn btn-terra btn-sm" onClick={loadVillagers}>🔄 Refresh</button>
        </div>
      </div>

      <div className="grid-4 mb-20">
        <div className="stat-card c-green"><div className="stat-label">Total Villagers</div><div className="stat-value">{villagers.length}</div></div>
        <div className="stat-card c-terra"><div className="stat-label">Active</div><div className="stat-value">{villagers.filter((v) => v.isActive).length}</div></div>
        <div className="stat-card c-gold"><div className="stat-label">With Phone</div><div className="stat-value">{villagers.filter((v) => v.phone).length}</div></div>
        <div className="stat-card c-sky"><div className="stat-label">Sectors</div><div className="stat-value">{new Set(villagers.map((v) => v.sector).filter(Boolean)).size}</div></div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">List</div>
          <input className="form-control compact" placeholder="Search name/phone/village" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="card-body">
          {loading ? <div className="muted">Loading...</div> : null}
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Village</th>
                  <th>Sector</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((v) => (
                  <tr key={v._id}>
                    <td><strong>{v.name}</strong><div className="muted">@{v.username}</div></td>
                    <td>{v.phone || '—'}</td>
                    <td>{v.village || '—'}</td>
                    <td>{v.sector || '—'}</td>
                    <td><span className={`badge ${v.isActive ? 'g' : 't'}`}>{v.isActive ? 'Active' : 'Inactive'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!filtered.length ? <div className="muted">No villager records found.</div> : null}
        </div>
      </div>
    </div>
  );
}
