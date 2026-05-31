import { useEffect, useState } from 'react';
import { api } from '../api/client';
import RoleRoute from '../components/RoleRoute';

export default function RecordAttendance() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ empId: '', date: '', status: 'Present' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api('/employees').then(setEmployees).catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await api('/attendance', {
        method: 'POST',
        body: JSON.stringify({
          empId: Number(form.empId),
          date: form.date,
          status: form.status,
        }),
      });
      setMsg('Attendance recorded.');
      setForm({ empId: '', date: '', status: 'Present' });
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <RoleRoute roles={['admin', 'hr']}>
      <h1 className="page-title">Record Attendance</h1>
      <p className="page-desc">HR can log daily presence for any employee</p>
      <div className="panel" style={{ maxWidth: 420 }}>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Employee</label>
            <select value={form.empId} onChange={(e) => setForm({ ...form, empId: e.target.value })} required>
              <option value="">Select…</option>
              {employees.map((e) => (
                <option key={e.EmpID} value={e.EmpID}>{e.Name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Date</label>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Status</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option>Present</option>
              <option>Absent</option>
              <option>Late</option>
              <option>Remote</option>
            </select>
          </div>
          <button type="submit">Save</button>
          {msg && <p style={{ marginTop: '0.75rem', color: msg.includes('recorded') ? 'var(--success)' : 'var(--danger)' }}>{msg}</p>}
        </form>
      </div>
    </RoleRoute>
  );
}
