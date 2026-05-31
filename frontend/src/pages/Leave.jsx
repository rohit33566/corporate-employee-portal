import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function Leave() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ startDate: '', endDate: '', leaveType: 'Annual' });

  const load = () => api('/leave').then(setRows);
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    await api('/leave', { method: 'POST', body: JSON.stringify(form) });
    setForm({ startDate: '', endDate: '', leaveType: 'Annual' });
    load();
  };

  return (
    <>
      <h1 className="page-title">Leave Requests</h1>
      <p className="page-desc">Submit and track your time-off applications</p>

      <div className="panel" style={{ maxWidth: 420 }}>
        <h2>Apply for leave</h2>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Start date</label>
            <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>End date</label>
            <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Type</label>
            <select value={form.leaveType} onChange={(e) => setForm({ ...form, leaveType: e.target.value })}>
              <option>Annual</option>
              <option>Sick</option>
              <option>Personal</option>
            </select>
          </div>
          <button type="submit">Submit request</button>
        </form>
      </div>

      <div className="panel">
        <h2>Your requests</h2>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Start</th>
              <th>End</th>
              <th>Type</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.LeaveID}>
                <td>{r.LeaveID}</td>
                <td>{r.StartDate}</td>
                <td>{r.EndDate}</td>
                <td>{r.LeaveType}</td>
                <td><span className={`badge ${r.Status?.toLowerCase()}`}>{r.Status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
