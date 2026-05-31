import { useAuth } from '../context/AuthContext';
import Forbidden from '../pages/Forbidden';

export default function RoleRoute({ children, roles }) {
  const { user } = useAuth();
  const role = user?.role;

  if (!roles.includes(role) && role !== 'admin') {
    return <Forbidden />;
  }
  return children;
}
