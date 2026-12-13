
import { NavLink, Outlet } from 'react-router-dom';

export default function Layout() {
    return (
        <div className="app-layout">
            <aside className="sidebar">
                <div className="brand">
                    <div className="brand-icon">G</div>
                    <div>
                        <h2>GradeTrack</h2>
                        <span>Student Management</span>
                    </div>
                </div>

                <nav>
                    <NavLink to="/" end>
                        <span>◫</span> Dashboard
                    </NavLink>

                    <NavLink to="/students">
                        <span>♙</span> Students
                    </NavLink>

                    <NavLink to="/analytics">
                        <span>▥</span> Analytics
                    </NavLink>
                </nav>

                <div className="sidebar-footer">
                    <span className="status-dot"></span>
                    Academic Management System
                </div>
            </aside>

            <main className="main-content">
                <header className="topbar">
                    <span>Student Grade Tracker</span>
                    <span className="topbar-tag">Academic Overview</span>
                </header>

                <div className="page-container">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
