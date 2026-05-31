import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function Employees() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    api('/employees').then(setRows);
  }, []);

  return (
    <>
      <h1 className="page-title">Employees</h1>
      <p className="page-desc">Directory of all staff (HR / Admin / Manager)</p>
      <div className="panel">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Department</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.EmpID}>
                <td>{e.EmpID}</td>
                <td>{e.Name}</td>
                <td>{e.Email}</td>
                <td>{e.Phone || '—'}</td>
                <td>{e.DeptName}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
