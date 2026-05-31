import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Announcements() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [text, setText] = useState('');
  const canPost = ['admin', 'hr'].includes(user.role);

  const load = () => api('/announcements').then(setRows);
  useEffect(() => { load(); }, []);

  const post = async (e) => {
    e.preventDefault();
    await api('/announcements', { method: 'POST', body: JSON.stringify({ annText: text }) });
    setText('');
    load();
  };

  return (
    <>
      <h1 className="page-title">Announcements</h1>
      <p className="page-desc">Company-wide communications</p>

      {canPost && (
        <div className="panel" style={{ maxWidth: 520 }}>
          <h2>Post announcement</h2>
          <form onSubmit={post}>
            <div className="form-group">
              <label>Message</label>
              <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} required />
            </div>
            <button type="submit">Publish</button>
          </form>
        </div>
      )}

      <div className="panel">
        {rows.map((a) => (
          <div key={a.AnnID} style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
            <p>{a.AnnText}</p>
            <p style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: '0.5rem' }}>
              {a.AuthorName || 'System'} · {a.AnnDate}
            </p>
          </div>
        ))}
      </div>
    </>
  );
}
