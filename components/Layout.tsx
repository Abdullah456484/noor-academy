import React from 'react';
import { User, UserRole } from '../types';
import { LogOut, LayoutDashboard, GraduationCap, Menu, X, Moon, Sun, Settings, User as UserIcon, Info } from 'lucide-react';
import { APP_NAME } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
  onLogout: () => void;
  currentView: string;
  onNavigate: (view: string) => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, user, onLogout, currentView, onNavigate, isDarkMode, onToggleTheme 
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  const NavItem = ({ view, icon: Icon, label }: { view: string, icon: any, label: string }) => (
    <button
      onClick={() => {
        onNavigate(view);
        setIsSidebarOpen(false);
      }}
      className={`flex items-center w-full px-4 py-3 mb-2 rounded-lg transition-colors ${
        currentView === view 
          ? 'bg-primary-700 text-white shadow-md' 
          : 'text-primary-100 hover:bg-primary-800 hover:text-white'
      }`}
    >
      <Icon className="w-5 h-5 mr-3" />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className={`flex h-screen overflow-hidden ${isDarkMode ? 'dark' : ''} bg-slate-50 dark:bg-slate-900`}>
      {/* Sidebar Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-primary-900 text-white transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between p-6 border-b border-primary-800">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gold-500 rounded-full flex items-center justify-center">
              <Moon className="w-5 h-5 text-white fill-current" />
            </div>
            <span className="text-xl font-serif font-bold text-white">{APP_NAME}</span>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-primary-200">
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="p-4 mt-4">
          <NavItem view="dashboard" icon={LayoutDashboard} label="Dashboard" />
          <NavItem view="learn" icon={GraduationCap} label="Learning Modules" />
          <NavItem view="profile" icon={UserIcon} label="Profile" />
          <NavItem view="about" icon={Info} label="About Us" />
          {user.role === UserRole.ADMIN && (
             <NavItem view="admin" icon={Settings} label="Admin Panel" />
          )}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-primary-800 bg-primary-900">
          <div className="flex items-center mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-primary-700 flex items-center justify-center text-sm font-bold">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="ml-3 overflow-hidden">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-primary-300 truncate">{user.email}</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="flex items-center justify-center w-full px-4 py-2 text-sm text-red-200 bg-red-900/30 hover:bg-red-900/50 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden transition-colors duration-300">
        <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 shadow-sm z-10 transition-colors duration-300">
          <div className="flex items-center justify-between px-6 py-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-semibold text-slate-800 dark:text-white ml-2 lg:ml-0 capitalize">
              {currentView === 'dashboard' ? 'Overview' : 
               currentView === 'learn' ? 'Learning Center' : 
               currentView === 'profile' ? 'My Profile' :
               currentView === 'about' ? 'About Us' :
               currentView.replace('-', ' ')}
            </h1>
            <div className="flex items-center space-x-4">
               <button
                 onClick={onToggleTheme}
                 className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                 aria-label="Toggle Dark Mode"
               >
                 {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
               </button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8 dark:text-slate-200">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};