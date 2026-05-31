import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function HrAttendance() {
  const [records, setRecords] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    api('/attendance').then(setRecords);
    api('/attendance/analytics/summary').then(setAnalytics);
  }, []);

  return (
    <>
      <h1 className="page-title">Attendance Analytics</h1>
      <p className="page-desc">Managerial dashboard for workforce presence</p>

      {analytics && (
        <div className="card-grid">
          {analytics.byStatus.map((s) => (
            <div className="stat-card" key={s.Status}>
              <div className="value">{s.count}</div>
              <div className="label">{s.Status}</div>
            </div>
          ))}
        </div>
      )}

      {analytics?.byDept?.length > 0 && (
        <div className="panel">
          <h2>By department</h2>
          <table>
            <thead>
              <tr>
                <th>Department</th>
                <th>Present</th>
                <th>Absent</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {analytics.byDept.map((d) => (
                <tr key={d.DeptName}>
                  <td>{d.DeptName}</td>
                  <td>{d.present}</td>
                  <td>{d.absent}</td>
                  <td>{d.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="panel">
        <h2>All records</h2>
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.AttID}>
                <td>{r.Name}</td>
                <td>{r.Date}</td>
                <td><span className={`badge ${r.Status?.toLowerCase()}`}>{r.Status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
