import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate(user?.role === 'admin' ? '/admin/login' : '/login');
  }

  return (
    <div className="shell">
      <header className="topbar">
        <NavLink to="/" className="brand">
          <strong>HarborStay</strong>
          <span>Corporate housing desk</span>
        </NavLink>
        <nav className="nav">
          {user?.role === 'admin' && <NavLink to="/admin/users">Users</NavLink>}
          {user?.role === 'requester' && (
            <>
              <NavLink to="/requests">My requests</NavLink>
              <NavLink to="/requests/new">New request</NavLink>
            </>
          )}
          {user?.role === 'supplier' && (
            <>
              <NavLink to="/opportunities">Opportunities</NavLink>
              <NavLink to="/options">My options</NavLink>
            </>
          )}
          {user && <NavLink to="/account/password">Reset password</NavLink>}
          {user && <span className="userchip">{user.name || user.email}</span>}
          {user && (
            <button className="linkish" type="button" onClick={handleLogout}>
              Log out
            </button>
          )}
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
