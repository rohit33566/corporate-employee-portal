import { getDb } from '../db.js';

/** Department IDs this manager oversees (Manages table). */
export function getManagedDeptIds(managerEmpId) {
  if (!managerEmpId) return [];
  const db = getDb();
  return db
    .prepare('SELECT DeptID FROM Manages WHERE ManagerID = ?')
    .all(managerEmpId)
    .map((r) => r.DeptID);
}

export function isManagerScoped(user) {
  return user.role === 'manager' && user.empId;
}

/** SQL fragment: employees in departments managed by this user. */
export function managedEmployeeFilter(managerEmpId) {
  const deptIds = getManagedDeptIds(managerEmpId);
  if (deptIds.length === 0) return { sql: '1=0', params: [] };
  const placeholders = deptIds.map(() => '?').join(',');
  return {
    sql: `e.DeptID IN (${placeholders})`,
    params: deptIds,
  };
}

export function assertCanAccessEmployee(user, targetEmpId) {
  if (user.role === 'admin' || user.role === 'hr') return true;
  if (user.role === 'employee') return user.empId === targetEmpId;
  if (user.role === 'manager') {
    const db = getDb();
    const emp = db.prepare('SELECT DeptID FROM Employee WHERE EmpID = ?').get(targetEmpId);
    if (!emp) return false;
    return getManagedDeptIds(user.empId).includes(emp.DeptID);
  }
  return false;
}
