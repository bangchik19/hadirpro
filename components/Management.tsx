
import React, { useState, useRef, useMemo } from 'react';
import { Student, UserRole } from '../types';

interface ManagementProps {
  role: UserRole;
  userClass: string | null;
  students: Student[];
  classes: string[];
  onAddStudent: (student: Student) => void;
  onRemoveStudent: (id: string) => void;
  onAddClass: (className: string) => void;
  onRemoveClass: (className: string) => void;
  onImportStudents: (students: Student[]) => void;
}

const Management: React.FC<ManagementProps> = ({ 
  role,
  userClass,
  students, 
  classes, 
  onAddStudent, 
  onRemoveStudent, 
  onAddClass,
  onRemoveClass,
  onImportStudents 
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'students' | 'classes'>('students');
  const [newName, setNewName] = useState('');
  // For users, default the class to their own class.
  const [newStudentClass, setNewStudentClass] = useState(role === 'user' ? (userClass || '') : '');
  const [newClassName, setNewClassName] = useState('');
  const [expandedClasses, setExpandedClasses] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim().toUpperCase();
    const studentClass = role === 'user' ? userClass : newStudentClass.trim();
    
    if (!name || !studentClass) return;

    const newStudent: Student = {
      id: Math.random().toString(36).substring(2, 11),
      name: name,
      class: studentClass,
    };

    onAddStudent(newStudent);
    setNewName('');
    if (role === 'admin') setNewStudentClass('');
  };

  const handleAddClassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newClassName.trim().toUpperCase();
    if (!name) return;
    onAddClass(name);
    setNewClassName('');
  };

  const toggleClass = (className: string) => {
    setExpandedClasses(prev => ({
      ...prev,
      [className]: !prev[className]
    }));
  };

  const groupedStudents = useMemo(() => {
    const groups: Record<string, Student[]> = {};
    const sorted = [...students].sort((a, b) => a.name.localeCompare(b.name));
    
    sorted.forEach(s => {
      if (!groups[s.class]) groups[s.class] = [];
      groups[s.class].push(s);
    });
    return groups;
  }, [students]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n');
      const imported: Student[] = [];

      lines.forEach((line, index) => {
        const trimmedLine = line.trim();
        if (!trimmedLine) return;
        if (index === 0 && (trimmedLine.toLowerCase().includes('nama') || trimmedLine.toLowerCase().includes('kelas'))) return;
        
        const parts = trimmedLine.split(',');
        if (parts.length >= 2) {
          const className = parts[0].trim().toUpperCase();
          const studentName = parts[1].trim().toUpperCase();
          
          if (className && studentName) {
            imported.push({
              id: Math.random().toString(36).substring(2, 11) + index,
              class: className,
              name: studentName,
            });
          }
        }
      });

      if (imported.length > 0) {
        onImportStudents(imported);
        alert(`Berjaya mengimport ${imported.length} orang pelajar.`);
      } else {
        alert('Format: Kelas, Nama Pelajar');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Tab Switcher for Admins */}
      {role === 'admin' && (
        <div className="flex space-x-1 bg-slate-200/50 p-1.5 rounded-2xl w-fit shadow-inner">
          <button 
            onClick={() => setActiveSubTab('students')}
            className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${activeSubTab === 'students' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Pelajar
          </button>
          <button 
            onClick={() => setActiveSubTab('classes')}
            className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${activeSubTab === 'classes' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Kelas
          </button>
        </div>
      )}

      {(activeSubTab === 'students' || role === 'user') ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Panel */}
          <div className="lg:col-span-1 bg-white p-8 rounded-[2rem] shadow-sm border border-slate-200 h-fit">
            <h3 className="text-xl font-black text-slate-800 mb-6 uppercase tracking-tight">Tambah Pelajar</h3>
            <form onSubmit={handleAddStudentSubmit} className="space-y-5">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Nama Penuh</label>
                <input 
                  type="text" 
                  value={newName}
                  onChange={e => setNewName(e.target.value.toUpperCase())}
                  placeholder="CTH: MUHAMMAD ALI"
                  className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all font-bold text-slate-700 uppercase"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Pilih Kelas</label>
                {role === 'admin' ? (
                  <select 
                    value={newStudentClass}
                    onChange={e => setNewStudentClass(e.target.value)}
                    className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all font-bold text-slate-700 appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23CBD5E1%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:1.25em_1.25em] bg-[right_1.25rem_center] bg-no-repeat"
                    required
                  >
                    <option value="">-- Sila Pilih --</option>
                    {classes.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                ) : (
                  <input 
                    type="text" 
                    value={userClass || ''} 
                    disabled 
                    className="w-full px-5 py-4 rounded-2xl border border-slate-100 bg-slate-50 text-slate-400 font-bold uppercase cursor-not-allowed" 
                  />
                )}
              </div>
              
              <button 
                type="submit"
                className="w-full py-5 bg-indigo-600 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95"
              >
                Simpan Pelajar
              </button>
            </form>

            {role === 'admin' && (
              <div className="mt-10 pt-8 border-t border-slate-100 text-center animate-in fade-in duration-500">
                <h4 className="text-sm font-black text-slate-800 mb-2 uppercase tracking-tight">Import Data</h4>
                <p className="text-[10px] text-slate-400 mb-6 font-bold uppercase tracking-wider">Format CSV: Kelas, Nama Pelajar</p>
                <input type="file" accept=".csv" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="px-6 py-4 border-2 border-dashed border-slate-200 text-slate-500 rounded-2xl hover:bg-slate-50 hover:border-indigo-400 hover:text-indigo-600 transition-all text-xs font-black uppercase tracking-widest w-full"
                >
                  <i className="fas fa-file-import mr-2 text-base"></i> Pilih Fail CSV
                </button>
              </div>
            )}
          </div>

          {/* List Panel */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-200 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Senarai Pelajar Aktif</h3>
                <p className="text-xs text-slate-400 font-bold uppercase mt-1">
                  {role === 'admin' ? 'Mengikut Folder Kelas' : `Kelas ${userClass}`}
                </p>
              </div>
              {students.length > 0 && role === 'admin' && (
                <button onClick={() => confirm('Padam semua pelajar?') && onImportStudents([])} className="text-[10px] text-rose-500 hover:text-rose-700 font-black uppercase tracking-widest bg-rose-50 px-5 py-3 rounded-2xl border border-rose-100 transition-all">
                  Kosongkan Data
                </button>
              )}
            </div>
            
            <div className="space-y-4">
              {Object.keys(groupedStudents).sort().map(className => (
                <div key={className} className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden transition-all hover:shadow-md">
                  <button 
                    onClick={() => toggleClass(className)}
                    className="w-full px-8 py-8 flex items-center justify-between hover:bg-indigo-50/20 transition-colors"
                  >
                    <div className="flex items-center">
                      <div className={`w-20 h-20 rounded-[1.75rem] ${expandedClasses[className] ? 'bg-indigo-600 text-white rotate-3' : 'bg-indigo-50 text-indigo-600'} flex items-center justify-center mr-8 transition-all shadow-sm`}>
                        <i className={`fas ${expandedClasses[className] ? 'fa-folder-open' : 'fa-folder'} text-4xl`}></i>
                      </div>
                      <div className="text-left">
                        <p className="font-black text-slate-800 text-3xl uppercase tracking-tighter">{className}</p>
                        <p className="text-xs text-slate-400 font-black mt-1 bg-slate-100 px-4 py-1.5 rounded-full inline-block tracking-widest">{groupedStudents[className].length} PELAJAR</p>
                      </div>
                    </div>
                    <i className={`fas fa-chevron-${expandedClasses[className] ? 'up' : 'down'} text-slate-300 text-xl transition-transform duration-300`}></i>
                  </button>
                  
                  {expandedClasses[className] && (
                    <div className="border-t border-slate-100 bg-slate-50/20 overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="text-slate-400 text-[10px] uppercase tracking-widest border-b border-slate-100">
                            <th className="px-10 py-5 font-black">Pelajar</th>
                            <th className="px-10 py-5 font-black text-center">Tindakan</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {groupedStudents[className].map((student) => (
                            <tr key={student.id} className="hover:bg-white transition-colors group">
                              <td className="px-10 py-6">
                                <div className="flex items-center">
                                  <div className={`w-12 h-12 rounded-2xl bg-slate-100 text-indigo-600 flex items-center justify-center mr-5 font-black text-sm border-2 border-white shadow-sm group-hover:scale-110 transition-transform`}>
                                    <i className="fas fa-user"></i>
                                  </div>
                                  <span className="text-lg font-bold text-slate-700 uppercase">{student.name}</span>
                                </div>
                              </td>
                              <td className="px-10 py-6 text-center">
                                <button onClick={() => onRemoveStudent(student.id)} className="w-12 h-12 rounded-2xl text-slate-300 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 border border-transparent transition-all flex items-center justify-center mx-auto">
                                  <i className="fas fa-trash-alt text-lg"></i>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))}
              {Object.keys(groupedStudents).length === 0 && (
                <div className="bg-white p-24 rounded-[3rem] border-2 border-dashed border-slate-200 text-center shadow-inner">
                  <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-8">
                    <i className="fas fa-users-slash text-5xl text-slate-200"></i>
                  </div>
                  <p className="text-slate-400 font-black text-2xl uppercase tracking-tighter">Pangkalan Data Pelajar Kosong</p>
                  <p className="text-sm text-slate-300 mt-2 font-bold max-w-sm mx-auto">
                    {role === 'admin' ? 'Sila tambah pelajar secara manual atau gunakan fungsi import CSV untuk memulakan sistem.' : `Sila tambah maklumat pelajar untuk kelas ${userClass} anda.`}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-right-4 duration-500">
          <div className="lg:col-span-1 bg-white p-8 rounded-[2rem] shadow-sm border border-slate-200 h-fit">
            <h3 className="text-xl font-black text-slate-800 mb-6 uppercase tracking-tight">Tambah Kelas</h3>
            <form onSubmit={handleAddClassSubmit} className="space-y-5">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Nama Kelas</label>
                <input 
                  type="text" 
                  value={newClassName}
                  onChange={e => setNewClassName(e.target.value.toUpperCase())}
                  placeholder="CTH: 5 AL-BIRUNI"
                  className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all font-bold uppercase"
                  required
                />
              </div>
              <button type="submit" className="w-full py-4 bg-indigo-600 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95">
                Simpan Kelas
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div className="p-8 border-b border-slate-100 bg-slate-50/30">
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Senarai Semua Kelas ({classes.length})</h3>
            </div>
            <div className="overflow-y-auto max-h-[600px]">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50/50 text-slate-400 text-[10px] uppercase tracking-widest border-b border-slate-100">
                    <th className="px-8 py-4 font-black">Identiti Kelas</th>
                    <th className="px-8 py-4 font-black">Populasi</th>
                    <th className="px-8 py-4 font-black text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[...classes].sort().map((className) => (
                    <tr key={className} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-8 py-6">
                        <div className="flex items-center">
                          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mr-4 font-black text-lg border-2 border-amber-100 group-hover:rotate-6 transition-transform">
                            <i className="fas fa-chalkboard"></i>
                          </div>
                          <span className="text-lg font-black text-slate-700 uppercase">{className}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-sm font-bold text-slate-500">
                        {students.filter(s => s.class === className).length} orang pelajar
                      </td>
                      <td className="px-8 py-6 text-center">
                        <button onClick={() => onRemoveClass(className)} className="w-12 h-12 rounded-2xl text-slate-300 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition-all">
                          <i className="fas fa-trash-alt text-lg"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Management;
