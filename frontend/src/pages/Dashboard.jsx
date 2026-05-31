import { useAuth } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';

export default function Dashboard() {
  const { user } = useAuth();
  const { data: stats, loading, error } = useApi('/dashboard/stats');

  if (loading) return <p className="loading">Loading dashboard…</p>;
  if (error) return <p className="error">{error}</p>;
  if (!stats) return null;

  const isStaff = ['admin', 'hr', 'manager'].includes(user.role);

  return (
    <>
      <h1 className="page-title">Welcome, {user.employee?.Name || user.username}</h1>
      <p className="page-desc">
        {isStaff
          ? 'Organization overview and HR analytics'
          : 'Your employee self-service dashboard'}
      </p>

      <div className="card-grid">
        {isStaff && (
          <>
            <div className="stat-card">
              <div className="value">{stats.employees}</div>
              <div className="label">Employees</div>
            </div>
            <div className="stat-card">
              <div className="value">{stats.departments}</div>
              <div className="label">Departments</div>
            </div>
            <div className="stat-card">
              <div className="value">{stats.projects}</div>
              <div className="label">Projects</div>
            </div>
            <div className="stat-card">
              <div className="value">{stats.pendingLeaves}</div>
              <div className="label">Pending leave requests</div>
            </div>
          </>
        )}
        {user.empId && (
          <>
            <div className="stat-card">
              <div className="value">{stats.myPendingLeaves ?? 0}</div>
              <div className="label">My pending leaves</div>
            </div>
            {stats.myPayroll && (
              <div className="stat-card">
                <div className="value">${stats.myPayroll.NetSalary?.toLocaleString()}</div>
                <div className="label">Latest net salary ({stats.myPayroll.PayPeriod})</div>
              </div>
            )}
          </>
        )}
        <div className="stat-card">
          <div className="value">{stats.announcements}</div>
          <div className="label">Announcements</div>
        </div>
      </div>

      {stats.attendanceSummary && (
        <div className="panel">
          <h2>Attendance overview</h2>
          <table>
            <thead>
              <tr>
                <th>Status</th>
                <th>Count</th>
              </tr>
            </thead>
            <tbody>
              {stats.attendanceSummary.map((r) => (
                <tr key={r.Status}>
                  <td><span className={`badge ${r.Status?.toLowerCase()}`}>{r.Status}</span></td>
                  <td>{r.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {stats.myAttendance?.length > 0 && (
        <div className="panel">
          <h2>Recent attendance</h2>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.myAttendance.map((a) => (
                <tr key={a.Date}>
                  <td>{a.Date}</td>
                  <td><span className={`badge ${a.Status?.toLowerCase()}`}>{a.Status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
