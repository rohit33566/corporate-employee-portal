import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();
  const empId = user.empId;
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!empId) return;
    api(`/employees/${empId}`).then((data) => {
      setProfile(data);
      setForm({ name: data.Name, email: data.Email, phone: data.Phone || '' });
    });
  }, [empId]);

  if (!empId) {
    return (
      <>
        <h1 className="page-title">Profile</h1>
        <p className="page-desc">Admin accounts are not linked to an employee record.</p>
      </>
    );
  }

  const save = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const updated = await api(`/employees/${empId}`, {
        method: 'PATCH',
        body: JSON.stringify(form),
      });
      setProfile(updated);
      setMsg('Profile updated successfully.');
    } catch (err) {
      setMsg(err.message);
    }
  };

  if (!profile) return <p className="loading">Loading profile…</p>;

  return (
    <>
      <h1 className="page-title">My Profile</h1>
      <p className="page-desc">Update your personal information (employee self-service)</p>

      <div className="panel" style={{ maxWidth: 480 }}>
        <form onSubmit={save}>
          <div className="form-group">
            <label>Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
            Department: {profile.DeptName || '—'} · ID: {profile.EmpID}
          </p>
          <button type="submit">Save changes</button>
          {msg && <p style={{ marginTop: '0.75rem', color: msg.includes('success') ? 'var(--success)' : 'var(--danger)' }}>{msg}</p>}
        </form>
      </div>

      {profile.projects?.length > 0 && (
        <div className="panel">
          <h2>Projects you work on</h2>
          <table>
            <thead>
              <tr>
                <th>Project</th>
                <th>Status</th>
                <th>Due</th>
              </tr>
            </thead>
            <tbody>
              {profile.projects.map((p) => (
                <tr key={p.ProjID}>
                  <td>{p.ProjName}</td>
                  <td><span className={`badge ${p.Status}`}>{p.Status}</span></td>
                  <td>{p.DueDate || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
