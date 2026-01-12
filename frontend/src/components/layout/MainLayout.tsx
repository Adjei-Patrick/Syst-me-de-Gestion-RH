import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  FileText,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  UserCog,
} from 'lucide-react';
import authService from '../../services/auth.service';
import { cn, getInitials } from '../../lib/utils';
import NotificationBell from './NotificationBell';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const currentUser = authService.getCurrentUser();

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const navigation = [
    {
      name: 'Tableau de bord',
      href: '/dashboard',
      icon: LayoutDashboard,
      roles: ['EMPLOYE', 'MANAGER', 'DIRECTEUR', 'RH', 'ADMIN'],
    },
    {
      name: 'Demander une absence',
      href: '/absences/new',
      icon: CalendarDays,
      roles: ['EMPLOYE', 'MANAGER', 'DIRECTEUR', 'RH', 'ADMIN'],
    },
    {
      name: 'Mes demandes',
      href: '/absences/my-requests',
      icon: FileText,
      roles: ['EMPLOYE', 'MANAGER', 'DIRECTEUR', 'RH', 'ADMIN'],
    },
    {
      name: 'Mise à jour du profil',
      href: '/profile/update',
      icon: UserCog,
      roles: ['EMPLOYE', 'MANAGER', 'DIRECTEUR', 'RH', 'ADMIN'],
    },
    {
      name: 'Évaluations',
      href: '/evaluations',
      icon: FileText,
      roles: ['EMPLOYE', 'MANAGER', 'DIRECTEUR', 'RH', 'ADMIN'],
    },
    {
      name: 'Validations',
      href: '/validations',
      icon: FileText,
      roles: ['MANAGER', 'DIRECTEUR', 'RH'],
    },
    {
      name: 'Mon équipe',
      href: '/team',
      icon: Users,
      roles: ['MANAGER', 'DIRECTEUR'],
    },
    {
      name: 'RH Dashboard',
      href: '/hr-dashboard',
      icon: LayoutDashboard,
      roles: ['RH', 'ADMIN'],
    },
  ];

  const filteredNavigation = navigation.filter(item =>
    item.roles.some(role => currentUser?.roles.includes(role))
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 bg-gradient-to-r from-primary to-secondary text-white z-50 shadow-lg">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-md hover:bg-white/10 hidden lg:block"
            >
              <Menu className="h-6 w-6" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md hover:bg-white/10 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>

            <div className="flex items-center space-x-3">
              <img
                src="/AGROCI_LOGO.jpg"
                alt="AGROCI"
                className="h-10 w-auto bg-white px-0 rounded"
              />
              <div>
                <h1 className="text-xl font-bold">AGROCI</h1>
                <p className="text-xs text-white/80">Gestion RH</p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <NotificationBell />

            {/* User Menu */}
            <div className="flex items-center space-x-3 border-l pl-4 border-white/20">
              <div className="hidden md:block text-right">
                <p className="text-sm font-medium">
                  {currentUser?.prenoms} {currentUser?.nom}
                </p>
                <p className="text-xs text-white/80">
                  {currentUser?.roles[0]}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center font-semibold">
                {currentUser && getInitials(currentUser.prenoms, currentUser.nom)}
              </div>
              <button className="hover:bg-white/10 p-2 rounded-md">
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-[64px] h-[calc(100vh-64px)] bg-white shadow-lg transition-all duration-300 z-40',
          sidebarOpen ? 'w-64' : 'w-20',
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <nav className="h-full overflow-y-auto py-6">
          <ul className="space-y-2 px-3">
            {filteredNavigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <li key={item.name}>
                  <Link
                    to={item.href}
                    className={cn(
                      'flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors',
                      isActive
                        ? 'bg-primary text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    )}
                  >
                    <item.icon className="h-5 w-5 flex-shrink-0" />
                    {sidebarOpen && (
                      <span className="text-sm font-medium">{item.name}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="absolute bottom-6 left-3 right-3 space-y-2">
            <Link
              to="/settings"
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <Settings className="h-5 w-5 flex-shrink-0" />
              {sidebarOpen && <span className="text-sm font-medium">Paramètres</span>}
            </Link>

            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="h-5 w-5 flex-shrink-0" />
              {sidebarOpen && <span className="text-sm font-medium">Déconnexion</span>}
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main
        className={cn(
          'pt-[64px] transition-all duration-300',
          sidebarOpen ? 'lg:ml-64' : 'lg:ml-20'
        )}
      >
        <div className="p-6">
          {children}
        </div>
      </main>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default MainLayout;


