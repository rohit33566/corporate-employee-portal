import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Attendance() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);

  useEffect(() => {
    if (user.empId) {
      api(`/attendance/employee/${user.empId}`).then(setRows);
    }
  }, [user.empId]);

  return (
    <>
      <h1 className="page-title">My Attendance</h1>
      <p className="page-desc">Daily presence records</p>
      <div className="panel">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.AttID}>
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
