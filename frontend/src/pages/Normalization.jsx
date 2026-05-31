import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function Normalization() {
  const [projects, setProjects] = useState([]);
  const [comparison, setComparison] = useState(null);

  useEffect(() => {
    api('/normalized/nor-projects').then(setProjects);
    api('/normalized/old-project-comparison').then(setComparison);
  }, []);

  return (
    <>
      <h1 className="page-title">Database Normalization</h1>
      <p className="page-desc">
        Demonstrates 1NF–5NF decomposition from your project report (client, norproject, projecttechnology, norworkson)
      </p>

      {comparison && (
        <div className="panel">
          <h2>{comparison.message}</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>
            Normalized tables: {comparison.normalizedProjectCount} projects vs {comparison.unnormalizedRows?.length} unnormalized row(s)
          </p>
          {comparison.unnormalizedRows?.map((o) => (
            <div key={o.ProjectID} style={{ fontSize: '0.85rem', marginBottom: '0.75rem' }}>
              <strong>{o.ProjectName}</strong> — Technologies: {o.TechnologiesUsed} · Employees: {o.EmployeesAssigned}
              <br />
              <span style={{ color: 'var(--muted)' }}>Client data duplicated: {o.ClientEmail}, {o.ClientAddress}</span>
            </div>
          ))}
        </div>
      )}

      <div className="panel">
        <h2>3NF / 4NF normalized projects</h2>
        {projects.map((p) => (
          <div key={p.ProjectID} style={{ marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
            <strong>{p.ProjectName}</strong> ({p.ProjectID}) — {p.ClientName}
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
              {p.StartDate} → {p.EndDate} · {p.ClientEmail}
            </p>
            <p style={{ marginTop: '0.35rem' }}>
              Technologies: {p.technologies?.join(', ') || '—'}
            </p>
            <p>Team: {p.team?.map((t) => t.Name).join(', ') || '—'}</p>
          </div>
        ))}
      </div>
    </>
  );
}
