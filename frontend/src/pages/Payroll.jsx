import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Payroll() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);

  useEffect(() => {
    if (user.empId) {
      api(`/payroll/employee/${user.empId}`).then(setRows);
    }
  }, [user.empId]);

  return (
    <>
      <h1 className="page-title">My Payroll</h1>
      <p className="page-desc">View salary, bonus, deductions, and net pay</p>
      <div className="panel">
        <table>
          <thead>
            <tr>
              <th>Period</th>
              <th>Salary</th>
              <th>Bonus</th>
              <th>Deductions</th>
              <th>Net</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.PayrollID}>
                <td>{r.PayPeriod}</td>
                <td>${r.Salary?.toLocaleString()}</td>
                <td>${(r.Bonus || 0).toLocaleString()}</td>
                <td>${(r.Deductions || 0).toLocaleString()}</td>
                <td><strong>${r.NetSalary?.toLocaleString()}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
