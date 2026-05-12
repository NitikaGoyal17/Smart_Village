import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../utils/api';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [village, setVillage] = useState(null);
  const [trend, setTrend] = useState([]);
  const [zoneState, setZoneState] = useState([true, true, true, true, false, true, true, true]);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [analyticsData, villageData, trendData] = await Promise.all([
          apiFetch('/analytics/dashboard'),
          apiFetch('/village/latest'),
          apiFetch('/analytics/complaints/trend?months=6'),
        ]);
        setSummary(analyticsData.data || null);
        setVillage(villageData?.data?.villages?.[0] || null);
        setTrend(trendData?.data?.trend || []);
      } catch (err) {
        setError(err.message);
      }
    };

    load();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setZoneState((prev) => prev.map((v, idx) => (idx === 4 ? false : Math.random() > 0.18 ? true : v)));
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  const dateLabel = useMemo(() => {
    return new Date().toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }, []);

  const liveUpdates = [
    'Water supply restored in Sector-A',
    'Road repair begins Monday in Sector-B',
    'Solar panels installed in Sector-D',
    'Village meeting 28 Mar 2026',
  ];

  const population = village?.population ?? 0;
  const households = village?.households ?? 0;
  const activeComplaints = summary?.complaints?.active ?? 0;
  const activeSchemes = summary?.schemes?.Active ?? 0;
  const waterLevel = village?.waterTankLevel ?? 0;
  const electricityHours = village?.electricityHours ?? 0;
  const loadSheddingHours = village?.loadSheddingHours ?? 0;

  const recentComplaints = summary?.recentComplaints || [];
  const trendMax = Math.max(1, ...trend.map((t) => t.filed || 0));

  const quickLinks = [
    { to: '/complaint', icon: '📢', label: 'File Complaint' },
    { to: '/schemes', icon: '📋', label: 'Govt. Schemes' },
    { to: '/infrastructure', icon: '🏗️', label: 'Infrastructure' },
    { to: '/contacts', icon: '📞', label: 'Emergency Contacts' },
  ];

  return (
    <div className="page-wrap">
      <div className="live-strip">
        <span className="live-badge">🚨 LIVE</span>
        <div className="live-marquee">
          {liveUpdates.join('  ·  ')}
        </div>
      </div>

      {error ? <div className="status-msg bad">❌ {error}</div> : null}

      <div className="dashboard-head">
        <div>
          <h1 className="dashboard-title">Village Dashboard</h1>
          <p className="dashboard-subtitle">{village?.district || 'Ludhiana District'} · {dateLabel}</p>
        </div>
        <Link to="/complaints" className="btn btn-terra dashboard-cta">📣 File Complaint</Link>
      </div>

      <div className="stats-visual-grid">
        <div className="viz-stat-card c-green">
          <div className="viz-icon">👥</div>
          <div className="viz-number">{population.toLocaleString('en-IN')}</div>
          <div className="viz-label">Population</div>
          <div className="viz-trend up">↑ 2.3% from last year</div>
        </div>

        <div className="viz-stat-card c-sky">
          <div className="viz-icon">🏠</div>
          <div className="viz-number">{households.toLocaleString('en-IN')}</div>
          <div className="viz-label">Households</div>
          <div className="viz-trend up">↑ 38 new this year</div>
        </div>

        <div className="viz-stat-card c-terra">
          <div className="viz-icon">📣</div>
          <div className="viz-number">{activeComplaints}</div>
          <div className="viz-label">Active Complaints</div>
          <div className="viz-trend down">{summary?.complaints?.Pending ?? 0} need attention</div>
        </div>

        <div className="viz-stat-card c-gold">
          <div className="viz-icon">🏗️</div>
          <div className="viz-number">{activeSchemes}</div>
          <div className="viz-label">Active Schemes</div>
          <div className="viz-trend up">↑ 2 new this quarter</div>
        </div>
      </div>

      <div className="dashboard-panels-grid mt-20">
        <div className="card panel-card">
          <div className="card-header">
            <div>
              <div className="card-title">💧 Water Supply</div>
              <div className="card-sub">Main overhead tank</div>
            </div>
            <span className="badge g">✅ Normal</span>
          </div>
          <div className="card-body">
            <div className="water-meter-wrap">
              <div
                className="water-meter-circle"
                style={{
                  background: `conic-gradient(var(--sky) ${waterLevel * 3.6}deg, #dfe8ec 0deg)`,
                }}
              >
                <div className="water-meter-inner">{waterLevel}%</div>
              </div>
            </div>

            <div className="meter-label">Tank Level: <strong>{waterLevel}%</strong></div>
            <div className="progress-line"><span style={{ width: `${waterLevel}%` }} /></div>
            <div className="muted text-center mt-12">Next refill: Tomorrow 6 AM</div>
          </div>
        </div>

        <div className="card panel-card">
          <div className="card-header">
            <div>
              <div className="card-title">⚡ Electricity</div>
              <div className="card-sub">Zone-wise supply status</div>
            </div>
            <span className="badge g">Active</span>
          </div>
          <div className="card-body">
            <div className="zone-grid">
              {['Zone-A', 'Zone-B', 'Zone-C', 'Zone-D', 'Zone-E', 'Zone-F', 'Zone-G', 'Zone-H'].map((zone, idx) => (
                <div className={`ez ${zoneState[idx] ? 'on' : ''}`} key={zone}>
                  <div className="edot" />
                  {zone}
                </div>
              ))}
            </div>

            <div className="power-note">⚡ Today: {electricityHours} hrs · Load shedding: {loadSheddingHours} hrs</div>
          </div>
        </div>

        <div className="card panel-card">
          <div className="card-header">
            <div>
              <div className="card-title">🏗️ Dev Progress</div>
              <div className="card-sub">Ongoing projects</div>
            </div>
          </div>
          <div className="card-body">
            {[
              ['Road Construction', 78, 'sky'],
              ['School Renovation', 95, 'sky'],
              ['Water Pipeline', 55, 'gold'],
              ['Solar Street Lights', 100, 'green'],
            ].map(([label, value, tone]) => (
              <div className="project-row" key={label}>
                <div className="project-head">
                  <span>{label}</span>
                  <strong>{value}%</strong>
                </div>
                <div className="project-progress"><span className={`tone-${tone}`} style={{ width: `${value}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dashboard-panels-grid mt-20">
        <div className="card panel-card">
          <div className="card-header">
            <div>
              <div className="card-title">📊 Monthly Complaints</div>
              <div className="card-sub">6-month trend</div>
            </div>
          </div>
          <div className="card-body">
            <div className="chart-wrap-2">
              {trend.map((item) => {
                const filedHeight = Math.max(8, Math.round(((item.filed || 0) / trendMax) * 100));
                const resolvedHeight = Math.max(6, Math.round((((item.resolved || 0) || 0) / trendMax) * 100));
                return (
                  <div className="chart-col" key={item.label}>
                    <div className="bar-group">
                      <span className="bar filed" style={{ height: `${filedHeight}%` }} />
                      <span className="bar resolved" style={{ height: `${resolvedHeight}%` }} />
                    </div>
                    <div className="bar-label">{String(item.label || '').split(' ')[0]}</div>
                  </div>
                );
              })}
            </div>
            <div className="legend-row">
              <span><i className="dot filed" /> Filed</span>
              <span><i className="dot resolved" /> Resolved</span>
            </div>
          </div>
        </div>

        <div className="card panel-card">
          <div className="card-header">
            <div>
              <div className="card-title">🗂️ Recent Complaints</div>
              <div className="card-sub">Latest 4 submissions</div>
            </div>
            <Link to="/complaints-list" className="btn btn-ghost btn-sm">All →</Link>
          </div>
          <div className="card-body recent-list">
            {recentComplaints.slice(0, 4).map((c) => (
              <div className="recent-item" key={c._id}>
                <div className="recent-main">
                  <div className="recent-title">{c.category}</div>
                  <div className="recent-sub">{c.village} · {new Date(c.createdAt).toLocaleDateString('en-IN')}</div>
                </div>
                <span className={`badge ${c.status === 'Resolved' ? 'g' : c.status === 'Pending' ? 'gd' : 't'}`}>{c.status}</span>
              </div>
            ))}
            {!recentComplaints.length ? <div className="muted">No complaints yet.</div> : null}
          </div>
        </div>

        <div className="card panel-card">
          <div className="card-header">
            <div>
              <div className="card-title">🏘️ Village Info</div>
              <div className="card-sub">Ludhiana District</div>
            </div>
          </div>
          <div className="card-body village-info">
            <div className="info-row"><span>📍 Location</span><strong>Block-A, Ludhiana</strong></div>
            <div className="info-row"><span>🗺️ Area</span><strong>12.4 km²</strong></div>
            <div className="info-row"><span>🏫 Schools</span><strong>{village?.schoolCount || 4} (2 Govt, 2 Pvt)</strong></div>
            <div className="info-row"><span>🏥 PHC / CHC</span><strong>{village?.phcCount || 2} + 1</strong></div>
            <div className="info-row"><span>🌾 Main Crops</span><strong>{Array.isArray(village?.mainCrops) ? village.mainCrops.join(', ') : 'Wheat, Rice'}</strong></div>
            <div className="info-row"><span>🗳️ GP Members</span><strong>11</strong></div>
            <div className="info-row"><span>📅 Last Election</span><strong>Jan 2025</strong></div>
            <div className="map-placeholder">🗺️ Village Map (GIS ready)</div>
          </div>
        </div>
      </div>

      <div className="mt-20">
        <div className="quick-title">⚡ Quick Access</div>
        <div className="grid-4">
          {quickLinks.map((item) => (
            <Link to={item.to} className="qlink" key={item.to}>
              <span className="qi">{item.icon}</span>
              <span className="ql">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
