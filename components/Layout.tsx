
import React from 'react';
import { UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userName: string;
  userRole: UserRole;
  userClass: string | null;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, userName, userRole, userClass, onLogout }) => {
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Sidebar */}
      <nav className="w-full md:w-72 bg-slate-900 text-white flex-shrink-0 shadow-2xl z-20 flex flex-col">
        <div className="p-8 flex items-center space-x-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-900/50">
            <i className="fas fa-user-check text-xl"></i>
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tighter uppercase">HadirPro</h1>
            <p className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">Premium Edition</p>
          </div>
        </div>
        
        <div className="mt-8 px-4 space-y-3 flex-1">
          <NavItem 
            icon="fa-chart-pie" 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <NavItem 
            icon="fa-clipboard-list" 
            label="Rekod Kehadiran" 
            active={activeTab === 'mark'} 
            onClick={() => setActiveTab('mark')} 
          />
          <NavItem 
            icon="fa-history" 
            label="Sejarah & Laporan" 
            active={activeTab === 'history'} 
            onClick={() => setActiveTab('history')} 
          />
          <NavItem 
            icon="fa-robot" 
            label="HadirPro AI" 
            active={activeTab === 'ai'} 
            onClick={() => setActiveTab('ai')} 
            isSpecial
          />
          <NavItem 
            icon="fa-user-cog" 
            label="Pengurusan" 
            active={activeTab === 'management'} 
            onClick={() => setActiveTab('management')} 
          />
        </div>

        <div className="p-6 border-t border-slate-800">
          <button 
            onClick={onLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-rose-400 hover:bg-rose-500/10 transition-all font-bold text-sm"
          >
            <i className="fas fa-sign-out-alt"></i>
            <span>Log Keluar</span>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-slate-50 p-6 md:p-10">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">
              {activeTab === 'management' ? 'Pengurusan' : activeTab === 'ai' ? 'HadirPro AI' : activeTab.replace('-', ' ')}
            </h2>
            <p className="text-slate-400 text-sm font-medium mt-1">
              {userRole === 'admin' ? 'Sistem pengurusan keseluruhan sekolah.' : `Pengurusan kehadiran kelas ${userClass}.`}
            </p>
          </div>
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-4 bg-white px-5 py-3 rounded-[2rem] shadow-sm border border-slate-100">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-black text-slate-800 uppercase tracking-tighter">{userName}</p>
                <div className="flex items-center justify-end space-x-2 mt-0.5">
                  <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${userRole === 'admin' ? 'bg-amber-100 text-amber-600' : 'bg-indigo-50 text-indigo-500'}`}>
                    {userRole}
                  </span>
                  {userClass && (
                    <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                      {userClass}
                    </span>
                  )}
                </div>
              </div>
              <div className="h-12 w-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black text-sm shadow-xl">
                {getInitials(userName)}
              </div>
            </div>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
};

const NavItem = ({ icon, label, active, onClick, isSpecial }: { icon: string, label: string, active: boolean, onClick: () => void, isSpecial?: boolean }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center space-x-4 px-5 py-4 rounded-2xl transition-all duration-300 ${
      active 
      ? isSpecial ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xl shadow-indigo-900/50 translate-x-1' : 'bg-indigo-600 text-white shadow-xl shadow-indigo-900/50 translate-x-1' 
      : isSpecial ? 'text-indigo-400 hover:bg-slate-800 hover:text-indigo-300' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`}
  >
    <i className={`fas ${icon} text-lg w-6 ${isSpecial && !active ? 'animate-pulse' : ''}`}></i>
    <span className="font-bold text-sm uppercase tracking-wider">{label}</span>
  </button>
);

export default Layout;
