import { Link } from 'react-router-dom';

export default function Forbidden() {
  return (
    <div className="panel" style={{ maxWidth: 480 }}>
      <h1 className="page-title">Access denied</h1>
      <p className="page-desc">You do not have permission to view this page.</p>
      <Link to="/" className="nav-link" style={{ display: 'inline-block', marginTop: '1rem' }}>
        ← Back to dashboard
      </Link>
    </div>
  );
}
