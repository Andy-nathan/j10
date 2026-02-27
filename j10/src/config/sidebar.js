import { NavLink } from 'react-router-dom';
import { Home, Building2, Users, Settings } from 'lucide-react';
import '../page_css/sidebar.css';
import logo from '../assets/logoj10.png';

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <img src={logo} alt="J10 logo" className="sidebar-logo" />
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/accueil" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          <Home size={16} />
          <span>Accueil</span>
        </NavLink>

        <NavLink to="/entreprise" className="nav-item">
          <Building2 size={16} />
          <span>Entreprises</span>
        </NavLink>

        <NavLink to="/utilisateur" className="nav-item">
          <Users size={16} />
          <span>Utilisateurs</span>
        </NavLink>
      </nav>

      <NavLink to="/parametres" className="nav-item sidebar-settings">
        <Settings size={16} />
        <span>Parametre</span>
      </NavLink>
    </aside>
  );
};

export default Sidebar;
