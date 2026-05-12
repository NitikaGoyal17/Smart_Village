const contacts = [
  {
    name: 'Gurpreet Singh',
    role: 'Sarpanch Office',
    phone: '+91 98712 34567',
    email: 'sarpanch@smartvillage.gov.in',
  },
  {
    name: 'Ajay Officer',
    role: 'Development Officer',
    phone: '+91 98654 32109',
    email: 'officer@smartvillage.gov.in',
  },
  {
    name: 'Emergency Helpline',
    role: '24x7 Control Room',
    phone: '1800-000-111',
    email: 'help@smartvillage.gov.in',
  },
];

export default function ContactsPage() {
  return (
    <div className="page-wrap-sm">
      <div className="card mb-20">
        <div className="card-header">
          <div>
            <div className="card-title">📞 Contacts</div>
            <div className="card-sub">Important village support contacts</div>
          </div>
        </div>
      </div>

      <div className="list-wrap">
        {contacts.map((c) => (
          <div className="list-item" key={c.name}>
            <div>
              <strong>{c.name}</strong>
              <div className="muted">{c.role}</div>
              <div className="muted">{c.email}</div>
            </div>
            <div className="badge g">{c.phone}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
