import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import './Layout.css';

export const Layout: React.FC = () => {
  return (
    <div className="layout">
      <nav className="navbar">
        <div className="navbar-logo">Family House Finder</div>
        <div className="navbar-links">
          <Link to="/" className="nav-link">Buscar</Link>
          <Link to="/saved" className="nav-link">Guardadas</Link>
        </div>
      </nav>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
};
