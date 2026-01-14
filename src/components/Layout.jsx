import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, LayoutDashboard, Layers, LogOut } from 'lucide-react';
import './Layout.css';

const Layout = ({ children }) => {
    const { user, logout } = useAuth();
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();

    if (!user) return <>{children}</>;

    const NavItem = ({ to, icon: Icon, label }) => {
        const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));
        return (
            <Link
                to={to}
                onClick={() => setSidebarOpen(false)}
                className={`nav-item ${isActive ? 'active' : ''}`}
            >
                <Icon size={20} />
                <span>{label}</span>
            </Link>
        );
    };

    return (
        <div className="layout">
            {/* Mobile Header */}
            <header className="mobile-header">
                <div className="header-brand">
                    <button onClick={() => setSidebarOpen(!isSidebarOpen)} style={{ marginRight: '1rem' }}>
                        {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                    <span>ManageFlow</span>
                </div>
            </header>

            {/* Sidebar */}
            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <span>ManageFlow</span>
                </div>

                <div className="user-info">
                    <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Logged in as</div>
                    <div className="user-name">{user.name}</div>
                    <div className="user-role">{user.role}</div>
                </div>

                <nav className="nav-list">
                    {user.role === 'MANAGER' && (
                        <>
                            <NavItem to="/" icon={LayoutDashboard} label="Dashboard" />
                            <div className="nav-group-title">Stations</div>
                            <NavItem to="/team/Intake" icon={Layers} label="Intake" />
                            <NavItem to="/team/Prepping" icon={Layers} label="Prepping" />
                            <NavItem to="/team/Coating" icon={Layers} label="Coating" />
                            <NavItem to="/team/Quality Check" icon={Layers} label="Quality Check" />
                        </>
                    )}

                    {user.role === 'TEAM' && (
                        <NavItem to={`/team/${user.teamName}`} icon={Layers} label="My Station" />
                    )}
                </nav>

                <button onClick={logout} className="logout-btn">
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </aside>

            {/* Main Content */}
            <main className="main-content">
                <div className="container">
                    {children}
                </div>
            </main>

            {/* Overlay */}
            {isSidebarOpen && (
                <div
                    className="overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}
        </div>
    );
};

export default Layout;
