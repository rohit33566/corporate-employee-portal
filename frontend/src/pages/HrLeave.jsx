import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function HrLeave() {
  const [rows, setRows] = useState([]);

  const load = () => api('/leave').then(setRows);
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    await api(`/leave/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
    load();
  };

  return (
    <>
      <h1 className="page-title">Approve Leave</h1>
      <p className="page-desc">HR and managers can approve or reject leave requests</p>
      <div className="panel">
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Start</th>
              <th>End</th>
              <th>Type</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.LeaveID}>
                <td>{r.Name}</td>
                <td>{r.StartDate}</td>
                <td>{r.EndDate}</td>
                <td>{r.LeaveType}</td>
                <td><span className={`badge ${r.Status?.toLowerCase()}`}>{r.Status}</span></td>
                <td>
                  {r.Status === 'Pending' && (
                    <div className="flex-row">
                      <button type="button" onClick={() => setStatus(r.LeaveID, 'Approved')}>Approve</button>
                      <button type="button" className="danger" onClick={() => setStatus(r.LeaveID, 'Rejected')}>Reject</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
