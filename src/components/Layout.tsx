import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Home,
  FileText,
  Plus,
  Users,
  Settings,
  Menu,
  X,
  LogOut,
  User,
  Bell,
  Search,
  ChevronDown,
  Activity, // Added for audit logs
} from 'lucide-react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Zakázky', href: '/contracts', icon: FileText },
    { name: 'Nová zakázka', href: '/contracts/new', icon: Plus },
  ];

  // Add admin/superadmin only navigation
  if (user?.role === 'admin' || user?.role === 'superadmin') {
    navigation.push({ name: 'Uživatelé', href: '/users', icon: Users });
    navigation.push({ name: 'Audit Logy', href: '/audit-logs', icon: Activity });
  }

  // Add superadmin only navigation
  if (user?.role === 'superadmin') {
    navigation.push({ name: 'Nastavení', href: '/settings', icon: Settings });
  }

  const getRoleName = (role: string) => {
    switch (role) {
      case 'user': return 'Uživatel';
      case 'admin': return 'Administrátor';
      case 'superadmin': return 'Super administrátor';
      default: return role;
    }
  };

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate('/');
  };

  const handleProfileClick = () => {
    setUserMenuOpen(false);
    navigate('/profile');
  };

  const handleSettingsClick = () => {
    setUserMenuOpen(false);
    navigate('/settings');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="mobile-overlay lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <div className={`sidebar lg:block ${sidebarOpen ? 'open' : ''}`}>
        {/* Sidebar header */}
        <div className="p-6 border-b border-blue-700">
          <div className="logo">
            <div className="logo-icon">
              <FileText className="h-6 w-6" />
            </div>
            <span>ZZÚK</span>
          </div>
          <p className="text-xs opacity-75 mt-2">Systém správy zakázek</p>
        </div>

        {/* Sidebar navigation */}
        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon className="sidebar-icon" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main content */}
      <div className="main-content">
        {/* Top bar */}
        <div className="top-bar-modern">
          <div className="flex items-center space-x-4">
            <button
              type="button"
              className="hamburger-button lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            
            <div className="hidden lg:block">
              <h1 className="text-xl font-semibold text-gray-900">
                {navigation.find(item => item.href === location.pathname)?.name || 'Dashboard'}
              </h1>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Search */}
            <div className="hidden md:flex search-container">
              <Search className="h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Hledat zakázky, uživatele..."
                className="search-input"
              />
            </div>

            {/* Notifications */}
            <div className="relative">
              <button 
                className="notification-button"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
              >
                <Bell className="h-5 w-5" />
                <span className="notification-badge"></span>
              </button>
              
              {notificationsOpen && (
                <div className="notification-dropdown">
                  <div className="notification-header">
                    <h3>Notifikace</h3>
                    <button 
                      onClick={() => setNotificationsOpen(false)}
                    >
                      Označit vše jako přečtené
                    </button>
                  </div>
                  <div className="notification-list">
                    <div className="notification-item">
                      <div className="notification-icon">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div className="notification-content">
                        <p>Nová zakázka byla vytvořena</p>
                        <p>Před 5 minutami</p>
                      </div>
                    </div>
                    <div className="notification-item">
                      <div className="notification-icon">
                        <User className="h-4 w-4" />
                      </div>
                      <div className="notification-content">
                        <p>Nový uživatel se přihlásil</p>
                        <p>Před 15 minutami</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* User menu */}
            <div className="relative">
              <button 
                className="user-menu-button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
              >
                <div className="user-avatar">
                  <User className="h-4 w-4 text-white" />
                </div>
                <div className="hidden md:block user-info">
                  <p className="text-sm font-medium text-gray-900">{user?.username}</p>
                  <p className="text-xs text-gray-500">{getRoleName(user?.role || '')}</p>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-400" />
              </button>
              
              {userMenuOpen && (
                <div className="user-dropdown">
                  <div className="user-dropdown-header">
                    <div className="user-avatar-large">
                      <User className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{user?.username}</p>
                      <p className="text-xs text-gray-500">{getRoleName(user?.role || '')}</p>
                    </div>
                  </div>
                  <div className="user-dropdown-menu">
                    <button 
                      className="user-dropdown-item"
                      onClick={handleProfileClick}
                    >
                      <User className="h-4 w-4" />
                      <span>Profil</span>
                    </button>
                    <button 
                      className="user-dropdown-item"
                      onClick={handleSettingsClick}
                    >
                      <Settings className="h-4 w-4" />
                      <span>Nastavení</span>
                    </button>
                    <div className="user-dropdown-divider"></div>
                    <button 
                      className="user-dropdown-item text-red-600 hover:text-red-700"
                      onClick={handleLogout}
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Odhlásit se</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Page content */}
        <div className="page-content">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Layout;
