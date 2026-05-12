const infraData = [
  {
    icon: '💧',
    color: 'rgba(42,141,181,.12)',
    title: 'Water Supply System',
    status: 'on',
    statusText: 'Operational',
    items: [
      ['Source', 'Underground Borewell'],
      ['Tank Capacity', '2,00,000 L'],
      ['Current Level', '72%'],
      ['Daily Supply', '5 AM – 9 AM'],
      ['Households Covered', '3,100 / 3,240'],
      ['Last Maintenance', '18 Mar 2026'],
    ],
  },
  {
    icon: '⚡',
    color: 'rgba(232,160,32,.12)',
    title: 'Electricity Grid',
    status: 'on',
    statusText: 'Operational',
    items: [
      ['Supply Hours', '18 hrs / day'],
      ['Load Shedding', '11 PM – 5 AM'],
      ['Transformer Capacity', '500 kVA'],
      ['Connections', '3,210'],
      ['Pending Connections', '30'],
      ['Last Fault', '5 Mar 2026'],
    ],
  },
  {
    icon: '🛣️',
    color: 'rgba(192,98,47,.12)',
    title: 'Road Network',
    status: 'partial',
    statusText: 'Partial Repair',
    items: [
      ['Total Length', '48 km'],
      ['Pucca Roads', '34 km (71%)'],
      ['Kaccha Roads', '14 km (29%)'],
      ['Under Repair', 'SH-42 (3 km)'],
      ['Completion', 'Apr 2026'],
      ['Speed Bumps', '42 installed'],
    ],
  },
  {
    icon: '🏫',
    color: 'rgba(45,122,79,.12)',
    title: 'Schools',
    status: 'on',
    statusText: 'Operational',
    items: [
      ['Govt. Schools', '2'],
      ['Private Schools', '2'],
      ['Total Students', '1,840'],
      ['Teachers', '48'],
      ['Classrooms', '72'],
      ['Mid-day Meal', 'Available'],
    ],
  },
  {
    icon: '🏥',
    color: 'rgba(42,141,181,.12)',
    title: 'Health Centres',
    status: 'on',
    statusText: 'Operational',
    items: [
      ['PHC', '2 (24x7)'],
      ['CHC', '1'],
      ['Doctors', '6'],
      ['Nurses & Staff', '18'],
      ['Beds', '30'],
      ['Ambulance', '1 available'],
    ],
  },
  {
    icon: '🗑️',
    color: 'rgba(192,98,47,.12)',
    title: 'Sanitation / Waste',
    status: 'partial',
    statusText: 'Partial',
    items: [
      ['ODF Status', 'Achieved (2023)'],
      ['Toilets', '3,100 HH'],
      ['Waste Collection', 'Mon, Wed, Fri'],
      ['Compost Pit', '2 community pits'],
      ['Drain Coverage', '68%'],
      ['Open Drains', '14 km remaining'],
    ],
  },
  {
    icon: '📡',
    color: 'rgba(45,122,79,.12)',
    title: 'Internet / Telecom',
    status: 'partial',
    statusText: 'Limited',
    items: [
      ['Jio Coverage', '85%'],
      ['Airtel Coverage', '78%'],
      ['BSNL Landline', '340 connections'],
      ['Gram Panchayat WiFi', 'Community hall'],
      ['CSC Centre', '1 operational'],
      ['BharatNet', 'Phase-2 pending'],
    ],
  },
  {
    icon: '💡',
    color: 'rgba(232,160,32,.12)',
    title: 'Street Lights',
    status: 'off',
    statusText: 'Partial Fault',
    items: [
      ['Total Lights', '420'],
      ['LED Lights', '380'],
      ['Faulty', '40 (Zone-E)'],
      ['Solar Lights', '60'],
      ['Repair Status', 'In progress'],
      ['ETA', '28 Mar 2026'],
    ],
  },
  {
    icon: '🌳',
    color: 'rgba(45,122,79,.12)',
    title: 'Green Cover / Parks',
    status: 'on',
    statusText: 'Maintained',
    items: [
      ['Community Parks', '3'],
      ['Plantation Drive', '2,800 trees'],
      ['Water Bodies', '2 ponds'],
      ['Open Gyms', '1'],
      ['Area Covered', '8.2 hectares'],
      ['Maintained By', 'Gram Panchayat'],
    ],
  },
];

const statusColors = {
  on: 'var(--green)',
  partial: 'var(--gold)',
  off: 'var(--terra)',
};

const coverageData = [
  { label: '💧 Water Supply', value: 74, color: 'var(--sky)', gradient: 'linear-gradient(90deg,var(--sky),#55b9d6)' },
  { label: '⚡ Electricity', value: 92, color: 'var(--gold)', gradient: 'linear-gradient(90deg,var(--gold),#f0c060)' },
  { label: '🛣️ Road Connectivity', value: 61, color: 'var(--terra)', gradient: 'linear-gradient(90deg,var(--terra),var(--terra-light))' },
  { label: '📡 Internet / Connectivity', value: 55, color: 'var(--green)', gradient: 'linear-gradient(90deg,var(--green),var(--green-light))' },
  { label: '🏫 Education Infra', value: 88, color: 'var(--green)', gradient: 'linear-gradient(90deg,var(--green),var(--green-light))' },
  { label: '🏥 Health Infrastructure', value: 79, color: 'var(--green)', gradient: 'linear-gradient(90deg,var(--green),var(--green-light))' },
];

export default function InfrastructurePage() {
  return (
    <div className="page-wrap">
      <div className="flex-between mb-20 anim-1">
        <div>
          <div className="section-title">Infrastructure Status</div>
          <div className="section-sub">Real-time status of village facilities and utilities</div>
        </div>
        <span className="badge g infra-update-badge">Last updated: Just now</span>
      </div>

      <div className="summary-strip anim-2">
        <div className="ss"><div className="sv sv-g">12</div><div className="sl">Operational</div></div>
        <div className="ss"><div className="sv sv-gd">3</div><div className="sl">Partial / Maintenance</div></div>
        <div className="ss"><div className="sv sv-t">1</div><div className="sl">Offline</div></div>
        <div className="ss"><div className="sv sv-sky">4</div><div className="sl">Upcoming</div></div>
      </div>

      <div className="grid-3 mb-28">
        {infraData.map((item, i) => (
          <article className={`infra-card anim-${Math.min(i + 3, 8)}`} key={item.title}>
            <div className="infra-top">
              <div className="infra-ico" style={{ background: item.color }}>{item.icon}</div>
              <div className="infra-top-text">
                <div className="infra-name">{item.title}</div>
                <div className="infra-status-line">
                  <span className={`sdot ${item.status}`} />
                  <span className="infra-status-text" style={{ color: statusColors[item.status] }}>{item.statusText}</span>
                </div>
              </div>
            </div>
            <div className="infra-body">
              {item.items.map(([key, value]) => (
                <div className="infra-row" key={`${item.title}-${key}`}>
                  <span className="infra-key">{key}</span>
                  <span className="infra-val">{value}</span>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div className="card anim-6 mb-20">
        <div className="card-header">
          <div>
            <div className="card-title">📊 Infrastructure Coverage</div>
            <div className="card-sub">Sector-wise availability (%)</div>
          </div>
        </div>
        <div className="card-body">
          <div className="coverage-list">
            {coverageData.map((row) => (
              <div key={row.label}>
                <div className="coverage-head">
                  <span>{row.label}</span>
                  <span style={{ color: row.color }}>{row.value}%</span>
                </div>
                <div className="prog-track">
                  <div className="prog-bar" style={{ width: `${row.value}%`, background: row.gradient }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
