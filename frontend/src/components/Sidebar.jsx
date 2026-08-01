import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Users, ArrowUpRight, ArrowDownLeft, FileText, Bell, Activity, Layers } from 'lucide-react';

const Sidebar = () => {
  return (
    <aside className="glass-card p-3 d-flex flex-column gap-2 mb-4" style={{ minWidth: '240px' }}>
      <div className="px-3 py-2 text-muted fw-bold text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>
        Admin Operations
      </div>

      <NavLink to="/admin-dashboard" className={({ isActive }) => `btn text-start d-flex align-items-center gap-3 p-3 rounded-3 fw-medium ${isActive ? 'btn-primary-gradient' : 'btn-glass'}`}>
        <LayoutDashboard size={20} />
        <span>Dashboard</span>
      </NavLink>

      <NavLink to="/admin/books" className={({ isActive }) => `btn text-start d-flex align-items-center gap-3 p-3 rounded-3 fw-medium ${isActive ? 'btn-primary-gradient' : 'btn-glass'}`}>
        <BookOpen size={20} />
        <span>Manage Books</span>
      </NavLink>

      <NavLink to="/admin/panel" className={({ isActive }) => `btn text-start d-flex align-items-center gap-3 p-3 rounded-3 fw-medium ${isActive ? 'btn-primary-gradient' : 'btn-glass'}`}>
        <Layers size={20} />
        <span>Authors/Categories/Pubs</span>
      </NavLink>

      <NavLink to="/issue-book" className={({ isActive }) => `btn text-start d-flex align-items-center gap-3 p-3 rounded-3 fw-medium ${isActive ? 'btn-primary-gradient' : 'btn-glass'}`}>
        <ArrowUpRight size={20} className="text-success" />
        <span>Issue Book</span>
      </NavLink>

      <NavLink to="/return-book" className={({ isActive }) => `btn text-start d-flex align-items-center gap-3 p-3 rounded-3 fw-medium ${isActive ? 'btn-primary-gradient' : 'btn-glass'}`}>
        <ArrowDownLeft size={20} className="text-warning" />
        <span>Return Book</span>
      </NavLink>

      <NavLink to="/admin/users" className={({ isActive }) => `btn text-start d-flex align-items-center gap-3 p-3 rounded-3 fw-medium ${isActive ? 'btn-primary-gradient' : 'btn-glass'}`}>
        <Users size={20} />
        <span>Students & Users</span>
      </NavLink>

      <NavLink to="/reports" className={({ isActive }) => `btn text-start d-flex align-items-center gap-3 p-3 rounded-3 fw-medium ${isActive ? 'btn-primary-gradient' : 'btn-glass'}`}>
        <FileText size={20} />
        <span>Export Reports</span>
      </NavLink>

      <NavLink to="/admin/announcements" className={({ isActive }) => `btn text-start d-flex align-items-center gap-3 p-3 rounded-3 fw-medium ${isActive ? 'btn-primary-gradient' : 'btn-glass'}`}>
        <Bell size={20} />
        <span>Announcements</span>
      </NavLink>

      <NavLink to="/admin/audit-logs" className={({ isActive }) => `btn text-start d-flex align-items-center gap-3 p-3 rounded-3 fw-medium ${isActive ? 'btn-primary-gradient' : 'btn-glass'}`}>
        <Activity size={20} />
        <span>Audit Activity Logs</span>
      </NavLink>
    </aside>
  );
};

export default Sidebar;
