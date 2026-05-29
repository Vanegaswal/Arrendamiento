import { NavLink } from 'react-router-dom';
import { Home, Users, FileText } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Home size={20} strokeWidth={2} />
        Arrendamiento
      </div>
      <div className="navbar-links">
        <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>
          <Home size={15} /> Inicio
        </NavLink>
        <NavLink to="/inquilinos" className={({ isActive }) => isActive ? 'active' : ''}>
          <Users size={15} /> Inquilinos
        </NavLink>
        <NavLink to="/comprobantes" className={({ isActive }) => isActive ? 'active' : ''}>
          <FileText size={15} /> Comprobantes
        </NavLink>
      </div>
    </nav>
  );
}
