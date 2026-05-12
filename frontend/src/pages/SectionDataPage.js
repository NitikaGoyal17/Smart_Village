import { useEffect, useMemo, useState } from 'react';

const sectionConfigs = {
  infrastructure: {
    title: '🏗️ Infrastructure',
    subtitle: 'Live infrastructure readiness and operational view',
    cards: [
      { icon: '🚰', label: 'Water Supply Coverage', value: '74%', trend: '↑ 4% this month', tone: 'up' },
      { icon: '⚡', label: 'Electricity Availability', value: '18 hrs', trend: '↑ 1 hr improved', tone: 'up' },
      { icon: '🛣️', label: 'Road Connectivity', value: '61%', trend: '3 km under repair', tone: 'down' },
      { icon: '💡', label: 'Street Lights Active', value: '380', trend: '40 faulty reported', tone: 'down' },
    ],
    rows: [
      { name: 'Main Overhead Water Tank', village: 'Main Village', status: 'Operational', metric: '72% filled' },
      { name: 'Zone A Electricity Grid', village: 'Sector-A', status: 'Operational', metric: '18 hrs/day' },
      { name: 'SH-42 Road Stretch', village: 'Sector-B', status: 'Partial', metric: '3 km repair' },
      { name: 'Zone-E Street Lights', village: 'Sector-E', status: 'Offline', metric: '40 faulty' },
      { name: 'Primary Health Centre-A', village: 'Sector-A', status: 'Operational', metric: '5 doctors' },
    ],
    chartLabel: 'Infrastructure Performance Index (real-time simulation)',
  },
  schemes: {
    title: '📑 Schemes',
    subtitle: 'Government scheme performance and outreach',
    cards: [
      { icon: '🏠', label: 'Active Housing Applications', value: '1,248', trend: '↑ 92 new this week', tone: 'up' },
      { icon: '🌾', label: 'PM-Kisan Beneficiaries', value: '2,710', trend: '↑ 3.1% quarterly', tone: 'up' },
      { icon: '🩺', label: 'Health Claims Processed', value: '648', trend: '↓ 14 pending', tone: 'down' },
      { icon: '🎓', label: 'Student Support Cases', value: '1,840', trend: '↑ 26 approved this cycle', tone: 'up' },
    ],
    rows: [
      { name: 'Pradhan Mantri Awas Yojana', village: 'Main Village', status: 'Active', metric: '412 applications' },
      { name: 'Jal Jeevan Mission', village: 'Sector-A', status: 'Active', metric: '96% tap access' },
      { name: 'PM Kisan Samman Nidhi', village: 'Sector-B', status: 'Active', metric: '₹2,000 tranche running' },
      { name: 'Ayushman Bharat PMJAY', village: 'Sector-C', status: 'Active', metric: '57 claims this month' },
      { name: 'PM Shram Yogi Maandhan', village: 'Sector-D', status: 'Partial', metric: 'Enrollment drive pending' },
    ],
    chartLabel: 'Scheme Adoption Trend (auto-updating)',
  },
  about: {
    title: 'ℹ️ About Smart Village',
    subtitle: 'Program health and citizen engagement overview',
    cards: [
      { icon: '👥', label: 'Registered Citizens', value: '14,820', trend: '↑ 2.3% YoY', tone: 'up' },
      { icon: '📨', label: 'Total Grievances', value: '30', trend: '6 active currently', tone: 'down' },
      { icon: '📡', label: 'Data Snapshots', value: '30', trend: 'Updated daily', tone: 'up' },
      { icon: '✅', label: 'Resolved Cases', value: '6', trend: '20% closure rate', tone: 'up' },
    ],
    rows: [
      { name: 'Village Monitoring Dashboard', village: 'Main Village', status: 'Active', metric: 'Realtime insights' },
      { name: 'Complaint Redressal Workflow', village: 'All Sectors', status: 'Operational', metric: 'Track + resolve' },
      { name: 'Scheme Awareness Program', village: 'Sector-A/B', status: 'Partial', metric: 'Weekly camps' },
      { name: 'Public Data Kiosk', village: 'Panchayat Office', status: 'Offline', metric: 'Maintenance scheduled' },
      { name: 'Helpline Integration', village: 'District Control', status: 'Operational', metric: '24x7 support' },
    ],
    chartLabel: 'Engagement Momentum (demo simulation)',
  },
};

const initialSeries = () => Array.from({ length: 14 }, () => Math.floor(Math.random() * 45) + 45);

export default function SectionDataPage({ sectionKey = 'infrastructure' }) {
  const config = sectionConfigs[sectionKey] || sectionConfigs.infrastructure;
  const [series, setSeries] = useState(initialSeries);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeries((prev) => [...prev.slice(1), Math.floor(Math.random() * 45) + 45]);
    }, 1800);

    return () => clearInterval(timer);
  }, []);

  const average = useMemo(() => {
    if (!series.length) return 0;
    return Math.round(series.reduce((sum, value) => sum + value, 0) / series.length);
  }, [series]);

  return (
    <div className="page-wrap">
      <div className="card mb-20">
        <div className="card-header">
          <div>
            <div className="card-title">{config.title}</div>
            <div className="card-sub">{config.subtitle}</div>
          </div>
        </div>
      </div>

      <div className="stats-visual-grid mb-20">
        {config.cards.map((item) => (
          <div className="viz-stat-card" key={item.label}>
            <div className="viz-icon">{item.icon}</div>
            <div className="section-kpi-value">{item.value}</div>
            <div className="viz-label">{item.label}</div>
            <div className={`viz-trend ${item.tone}`}>{item.trend}</div>
          </div>
        ))}
      </div>

      <div className="dashboard-panels-grid">
        <div className="card panel-card">
          <div className="card-header">
            <div>
              <div className="card-title">📈 Live Chart</div>
              <div className="card-sub">{config.chartLabel}</div>
            </div>
            <span className="badge g">Avg: {average}</span>
          </div>
          <div className="card-body">
            <div className="dynamic-chart-wrap">
              {series.map((point, idx) => (
                <div className="dynamic-chart-bar" key={`${point}-${idx}`}>
                  <span style={{ height: `${point}%` }} />
                </div>
              ))}
            </div>
            <div className="muted mt-12">Chart updates every ~2 sec using JS random simulation.</div>
          </div>
        </div>

        <div className="card panel-card section-wide">
          <div className="card-header">
            <div>
              <div className="card-title">📋 Section Data</div>
              <div className="card-sub">Dummy dataset to keep UI rich and non-empty</div>
            </div>
          </div>
          <div className="card-body">
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Area</th>
                    <th>Status</th>
                    <th>Metric</th>
                  </tr>
                </thead>
                <tbody>
                  {config.rows.map((row) => (
                    <tr key={row.name}>
                      <td><strong>{row.name}</strong></td>
                      <td>{row.village}</td>
                      <td>
                        <span className={`badge ${row.status === 'Operational' || row.status === 'Active' ? 'g' : row.status === 'Partial' ? 'gd' : 't'}`}>
                          {row.status}
                        </span>
                      </td>
                      <td>{row.metric}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
