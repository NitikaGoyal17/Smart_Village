export default function PlaceholderPage({ title, subtitle }) {
  return (
    <div className="page-wrap-sm">
      <div className="card">
        <div className="card-header">
          <div className="card-title">{title}</div>
        </div>
        <div className="card-body">
          <p className="muted">{subtitle || 'This module will be migrated next in the same MERN flow.'}</p>
        </div>
      </div>
    </div>
  );
}
