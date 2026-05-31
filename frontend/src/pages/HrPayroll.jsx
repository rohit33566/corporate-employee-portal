import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function HrPayroll() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    api('/payroll').then(setRows);
  }, []);

  return (
    <>
      <h1 className="page-title">Payroll Records</h1>
      <p className="page-desc">Salary data for your scope (full org for HR/Admin, your department for managers)</p>
      <div className="panel">
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Email</th>
              <th>Period</th>
              <th>Net salary</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.PayrollID}>
                <td>{r.Name}</td>
                <td>{r.Email}</td>
                <td>{r.PayPeriod}</td>
                <td>${r.NetSalary?.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
