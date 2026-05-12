import { useMemo, useState } from 'react';

const schemes = [
  {
    icon: '🏠',
    title: 'Pradhan Mantri Awas Yojana (PMAY)',
    desc: 'Financial assistance for construction of pucca houses to eligible rural households. Subsidy of ₹1.2 lakh for plain areas.',
    cat: 'Housing',
    status: 'Active',
    dept: 'Ministry of Housing',
    link: 'pmaymis.gov.in/',
    color: 'var(--green)',
  },
  {
    icon: '💧',
    title: 'Jal Jeevan Mission',
    desc: 'Safe and adequate piped drinking water supply to every rural household. Functional Household Tap Connection.',
    cat: 'Water',
    status: 'Active',
    dept: 'Jal Shakti Ministry',
    link: 'ejalshakti.gov.in/JJM/Login.aspx?Ty=se',
    color: 'var(--sky)',
  },
  {
    icon: '⚡',
    title: 'Saubhagya Scheme',
    desc: 'Free electricity connections to all rural households. BPL families get connection along with 5 LED bulbs and fan.',
    cat: 'Electricity',
    status: 'Active',
    dept: 'Ministry of Power',
    link: 'powermin.gov.in/en/content/saubhagya',
    color: 'var(--gold)',
  },
  {
    icon: '🌾',
    title: 'PM Kisan Samman Nidhi',
    desc: '₹6,000 per year income support to all farmer families in 3 equal instalments of ₹2,000 directly in bank accounts.',
    cat: 'Agriculture',
    status: 'Active',
    dept: 'Agriculture Ministry',
    link: 'pmkisan.gov.in',
    color: 'var(--green)',
  },
  {
    icon: '🏥',
    title: 'Ayushman Bharat — PMJAY',
    desc: 'Health insurance coverage of ₹5 lakh per family per year for secondary and tertiary care hospitalisation.',
    cat: 'Health',
    status: 'Active',
    dept: 'Ministry of Health',
    link: 'pmjay.gov.in',
    color: 'var(--terra)',
  },
  {
    icon: '📚',
    title: 'Samagra Shiksha Abhiyan',
    desc: 'School education from pre-primary to class 12. Provides infrastructure, teachers, mid-day meals and free textbooks.',
    cat: 'Education',
    status: 'Active',
    dept: 'Ministry of Education',
    link: 'samagra.gov.in',
    color: 'var(--green)',
  },
  {
    icon: '👵',
    title: 'PM Shram Yogi Maandhan',
    desc: 'Pension scheme for unorganised sector workers aged 18–40. Monthly pension of ₹3,000 after age 60 with small contribution.',
    cat: 'Social Security',
    status: 'Active',
    dept: 'Ministry of Labour',
    link: 'maandhan.in',
    color: 'var(--gold)',
  },
  {
    icon: '🛣️',
    title: 'Pradhan Mantri Gram Sadak Yojana',
    desc: 'All-weather road connectivity to unconnected habitations with population above 250 in plain areas.',
    cat: 'Roads',
    status: 'In Progress',
    dept: 'Rural Development',
    link: 'pmgsy.nic.in',
    color: 'var(--terra)',
  },
];

const categories = ['All', ...new Set(schemes.map((s) => s.cat))];

export default function SchemesPage() {
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredSchemes = useMemo(() => {
    if (activeCategory === 'All') return schemes;
    return schemes.filter((s) => s.cat === activeCategory);
  }, [activeCategory]);

  return (
    <div className="page-wrap">
      <div className="scheme-hero anim-1">
        <div className="scheme-hero-title">Government Schemes</div>
        <div className="scheme-hero-sub">
          Central &amp; State government welfare schemes available for villagers of Ludhiana District, Punjab.
        </div>
        <div className="scheme-hero-meta">8 active schemes · 2 newly launched this quarter</div>
      </div>

      <div className="filter-chips anim-2">
        {categories.map((cat) => (
          <button
            type="button"
            key={cat}
            className={`fchip ${activeCategory === cat ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid-3 anim-3">
        {filteredSchemes.map((scheme) => (
          <article className="sc" key={scheme.title} style={{ borderTopColor: scheme.color }}>
            <div className="sc-icon">{scheme.icon}</div>
            <div className="sc-title">{scheme.title}</div>
            <div className="sc-desc">{scheme.desc}</div>

            <div className="sc-meta">
              <span className="badge g">{scheme.cat}</span>
              <span className={`badge ${scheme.status === 'Active' ? 'g' : 'gd'}`}>{scheme.status}</span>
              <span className="badge gr">{scheme.dept}</span>
            </div>

            <div className="sc-actions">
              <a
                href={`https://${scheme.link}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline btn-sm sc-apply"
              >
                🌐 Apply Online
              </a>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => window.alert('Visit your nearest CSC centre or GP office to apply for this scheme.')}
              >
                ℹ️ Info
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
