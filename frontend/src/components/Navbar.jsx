import { Link, NavLink } from 'react-router-dom';

function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <img src="/icon.svg" alt="" />
          Smart Parking
        </Link>
        <nav aria-label="Main">
          <NavLink to="/reports">Free spaces</NavLink>
          <NavLink to="/scans">Scan a plate</NavLink>
          <NavLink to="/history">History</NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
