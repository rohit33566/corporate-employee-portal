import { Fragment, useEffect, useState } from 'react';
import { api } from '../api/client';
import { useApi } from '../hooks/useApi';

export default function Projects() {
  const { data: departments, loading, error } = useApi('/departments');
  const [projects, setProjects] = useState([]);
  const [teams, setTeams] = useState({});

  useEffect(() => {
    api('/projects').then(setProjects).catch(console.error);
  }, []);

  const loadTeam = async (projId) => {
    if (teams[projId]) return;
    const team = await api(`/projects/${projId}/team`);
    setTeams((t) => ({ ...t, [projId]: team }));
  };

  if (loading) return <p className="loading">Loading…</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <>
      <h1 className="page-title">Projects & Departments</h1>
      <p className="page-desc">Works_On (N:M), Department manages Project (1:N) — click a project to see its team</p>

      <div className="card-grid">
        {departments?.map((d) => (
          <div className="stat-card" key={d.DeptID}>
            <div className="value">{d.DeptName}</div>
            <div className="label">{d.employeeCount} employees · {d.projectCount} projects</div>
          </div>
        ))}
      </div>

      <div className="panel">
        <h2>Projects</h2>
        <table>
          <thead>
            <tr>
              <th>Project</th>
              <th>Department</th>
              <th>Manager</th>
              <th>Team</th>
              <th>Due</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <Fragment key={p.ProjID}>
                <tr>
                  <td>
                    <button type="button" className="secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }} onClick={() => loadTeam(p.ProjID)}>
                      {teams[p.ProjID] ? '▼' : '▶'} {p.ProjName}
                    </button>
                  </td>
                  <td>{p.DeptName}</td>
                  <td>{p.ManagerName || '—'}</td>
                  <td>{p.teamSize}</td>
                  <td>{p.DueDate || '—'}</td>
                  <td><span className={`badge ${p.Status}`}>{p.Status}</span></td>
                </tr>
                {teams[p.ProjID] && (
                  <tr>
                    <td colSpan={6} style={{ background: 'var(--bg)', fontSize: '0.85rem' }}>
                      <strong>Team:</strong>{' '}
                      {teams[p.ProjID].map((m) => `${m.Name} (${m.DeptName || '—'})`).join(' · ') || 'No members'}
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
