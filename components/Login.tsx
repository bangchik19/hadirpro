
import React, { useState } from 'react';
import { UserRole } from '../types';

interface LoginProps {
  onLogin: (name: string, role: UserRole, userClass: string) => void;
  existingClasses: string[];
}

const Login: React.FC<LoginProps> = ({ onLogin, existingClasses }) => {
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('user');
  const [userClass, setUserClass] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value.toUpperCase());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const selectedClass = userClass.trim();

    if (!trimmedName) {
      setError('Sila masukkan nama penuh anda.');
      return;
    }

    if (role === 'user') {
      if (!selectedClass) {
        setError('Sila pilih kelas anda dari senarai.');
        return;
      }
      onLogin(trimmedName, role, selectedClass);
    } else {
      // Logic for Admin
      if (password !== 'admin123') {
        setError('Kata laluan admin salah! Sila cuba lagi.');
        return;
      }
      onLogin(trimmedName, role, 'PENTADBIRAN');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-100 via-slate-50 to-slate-50">
      <div className="max-w-md w-full">
        {/* Logo Section */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-indigo-600 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-indigo-200 rotate-6">
            <i className="fas fa-user-check text-white text-3xl"></i>
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">HadirPro</h1>
          <p className="text-slate-500 font-medium mt-2">Sistem Rekod Kehadiran Pintar</p>
        </div>

        {/* Form Card */}
        <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 opacity-50"></div>
          
          <form onSubmit={handleSubmit} className="relative z-10 space-y-6">
            {/* Role Switcher */}
            <div className="bg-slate-100 p-1.5 rounded-2xl flex relative">
              <button
                type="button"
                onClick={() => { setRole('user'); setError(''); }}
                className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all relative z-10 ${role === 'user' ? 'text-indigo-600' : 'text-slate-400'}`}
              >
                Pengguna
              </button>
              <button
                type="button"
                onClick={() => { setRole('admin'); setError(''); }}
                className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all relative z-10 ${role === 'admin' ? 'text-indigo-600' : 'text-slate-400'}`}
              >
                Admin
              </button>
              <div 
                className={`absolute top-1.5 bottom-1.5 left-1.5 w-[calc(50%-0.375rem)] bg-white rounded-xl shadow-sm transition-transform duration-300 transform ${role === 'admin' ? 'translate-x-full' : 'translate-x-0'}`}
              ></div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 ml-1">Nama Penuh (HURUF BESAR)</label>
                <div className="relative">
                  <i className="fas fa-user absolute left-5 top-1/2 -translate-y-1/2 text-slate-300"></i>
                  <input 
                    type="text" 
                    value={name}
                    onChange={handleNameChange}
                    placeholder="MASUKKAN NAMA ANDA..."
                    className="w-full bg-slate-50 border-none px-12 py-4 rounded-2xl font-bold text-slate-800 placeholder:text-slate-300 focus:ring-4 focus:ring-indigo-100 outline-none transition-all uppercase"
                    required
                    autoFocus
                  />
                </div>
              </div>

              {role === 'user' ? (
                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 ml-1">Pilih Kelas</label>
                  <div className="relative">
                    <i className="fas fa-chalkboard absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 z-10"></i>
                    <select 
                      value={userClass}
                      onChange={(e) => setUserClass(e.target.value)}
                      className="w-full bg-slate-50 border-none pl-12 pr-10 py-4 rounded-2xl font-bold text-slate-800 focus:ring-4 focus:ring-indigo-100 outline-none transition-all uppercase appearance-none cursor-pointer"
                      required
                    >
                      <option value="" disabled className="text-slate-300">-- PILIH KELAS --</option>
                      {existingClasses.length > 0 ? (
                        [...existingClasses].sort().map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))
                      ) : (
                        <option value="" disabled>TIADA KELAS DITEMUI</option>
                      )}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-5 text-slate-300">
                      <i className="fas fa-chevron-down text-xs"></i>
                    </div>
                  </div>
                  {existingClasses.length === 0 && (
                    <p className="mt-2 text-[10px] text-slate-400 font-bold ml-1 italic">
                      * Sila log masuk sebagai Admin untuk menambah kelas pertama.
                    </p>
                  )}
                </div>
              ) : (
                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 ml-1">Kata Laluan Admin</label>
                  <div className="relative">
                    <i className="fas fa-lock absolute left-5 top-1/2 -translate-y-1/2 text-slate-300"></i>
                    <input 
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="KATA LALUAN..."
                      className="w-full bg-slate-50 border-none px-12 py-4 rounded-2xl font-bold text-slate-800 placeholder:text-slate-300 focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
                      required
                    />
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="bg-rose-50 text-rose-500 text-xs font-bold p-4 rounded-xl flex items-center animate-shake">
                <i className="fas fa-exclamation-circle mr-3"></i>
                {error}
              </div>
            )}

            <button 
              type="submit"
              className="w-full bg-indigo-600 text-white font-black uppercase tracking-widest py-5 rounded-[1.5rem] shadow-xl shadow-indigo-200 hover:bg-indigo-700 hover:shadow-indigo-300 transition-all active:scale-95 flex items-center justify-center group"
            >
              <span>Masuk {role === 'admin' ? 'Sebagai Admin' : 'Sistem'}</span>
              <i className="fas fa-arrow-right ml-3 group-hover:translate-x-1 transition-transform"></i>
            </button>
          </form>
        </div>

        <p className="text-center text-slate-400 text-xs mt-10 font-bold uppercase tracking-widest">
          &copy; 2024 HadirPro SMIDU • Edisi Premium
        </p>
      </div>
    </div>
  );
};

export default Login;
