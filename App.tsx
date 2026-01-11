
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import AttendanceMarking from './components/AttendanceMarking';
import HistoryReport from './components/HistoryReport';
import Management from './components/Management';
import AIAssistant from './components/AIAssistant';
import Login from './components/Login';
import { MOCK_STUDENTS, INITIAL_ATTENDANCE } from './constants';
import { Student, AttendanceRecord, UserRole } from './types';
import { supabaseService, supabase } from './services/supabaseService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<string[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<UserRole | null>(null);
  const [currentUserClass, setCurrentUserClass] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'error' | 'offline'>('offline');

  // Initial data load
  useEffect(() => {
    const loadData = async () => {
      // 1. Load basic user session from local storage
      const savedUser = localStorage.getItem('hadirpro_user');
      const savedRole = localStorage.getItem('hadirpro_role') as UserRole;
      const savedClass = localStorage.getItem('hadirpro_class');
      
      if (savedUser && savedRole) {
        setCurrentUser(savedUser);
        setCurrentUserRole(savedRole);
        setCurrentUserClass(savedClass);
      }

      // 2. Try loading from Supabase, fallback to LocalStorage
      setSyncStatus('syncing');
      try {
        if (supabase) {
          const [dbStudents, dbRecords, dbClasses] = await Promise.all([
            supabaseService.getStudents(),
            supabaseService.getAttendanceRecords(),
            supabaseService.getClasses()
          ]);

          setStudents(dbStudents.length > 0 ? dbStudents : MOCK_STUDENTS);
          setRecords(dbRecords.length > 0 ? dbRecords : INITIAL_ATTENDANCE);
          
          if (dbClasses.length > 0) {
            setClasses(dbClasses);
          } else {
            const initialClasses = [...new Set(MOCK_STUDENTS.map(s => s.class))];
            if (initialClasses.length === 0) initialClasses.push('Umum');
            setClasses(initialClasses);
          }
          setSyncStatus('synced');
        } else {
          // Fallback to LocalStorage
          const savedRecords = localStorage.getItem('hadirpro_records');
          const savedStudents = localStorage.getItem('hadirpro_students');
          const savedClasses = localStorage.getItem('hadirpro_classes');
          
          if (savedRecords) setRecords(JSON.parse(savedRecords));
          else setRecords(INITIAL_ATTENDANCE);

          if (savedStudents) setStudents(JSON.parse(savedStudents));
          else setStudents(MOCK_STUDENTS);

          if (savedClasses) setClasses(JSON.parse(savedClasses));
          else setClasses(['Umum']);
          
          setSyncStatus('offline');
        }
      } catch (err) {
        console.error("Load error:", err);
        setSyncStatus('error');
      }
    };

    loadData();
  }, []);

  const handleLogin = (name: string, role: UserRole, userClass: string) => {
    setCurrentUser(name);
    setCurrentUserRole(role);
    setCurrentUserClass(userClass);
    setActiveTab('dashboard');
    localStorage.setItem('hadirpro_user', name);
    localStorage.setItem('hadirpro_role', role);
    localStorage.setItem('hadirpro_class', userClass);
    
    if (role === 'user' && userClass && !classes.includes(userClass)) {
      handleAddClass(userClass);
    }
  };

  const handleLogout = () => {
    if (confirm('Adakah anda pasti untuk log keluar?')) {
      setCurrentUser(null);
      setCurrentUserRole(null);
      setCurrentUserClass(null);
      setActiveTab('dashboard');
      localStorage.removeItem('hadirpro_user');
      localStorage.removeItem('hadirpro_role');
      localStorage.removeItem('hadirpro_class');
    }
  };

  const handleSaveAttendance = async (newRecords: AttendanceRecord[]) => {
    setSyncStatus('syncing');
    setRecords(prev => {
      const datesToUpdate = [...new Set(newRecords.map(r => r.date))];
      const filtered = prev.filter(r => !datesToUpdate.includes(r.date));
      const updated = [...filtered, ...newRecords];
      localStorage.setItem('hadirpro_records', JSON.stringify(updated));
      return updated;
    });

    try {
      await supabaseService.saveAttendanceRecords(newRecords);
      setSyncStatus('synced');
    } catch (err) {
      console.error("Sync error:", err);
      setSyncStatus('error');
    }
  };

  const handleAddStudent = async (student: Student) => {
    setSyncStatus('syncing');
    setStudents(prev => {
      const updated = [...prev, student];
      localStorage.setItem('hadirpro_students', JSON.stringify(updated));
      return updated;
    });

    try {
      await supabaseService.saveStudent(student);
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
    }
  };

  const handleRemoveStudent = async (id: string) => {
    if(confirm('Padam pelajar ini?')) {
      setSyncStatus('syncing');
      setStudents(prev => {
        const updated = prev.filter(s => s.id !== id);
        localStorage.setItem('hadirpro_students', JSON.stringify(updated));
        return updated;
      });

      try {
        await supabaseService.deleteStudent(id);
        setSyncStatus('synced');
      } catch (err) {
        setSyncStatus('error');
      }
    }
  };

  const handleAddClass = async (className: string) => {
    if (classes.includes(className)) return;
    
    setSyncStatus('syncing');
    setClasses(prev => {
      const updated = [...prev, className];
      localStorage.setItem('hadirpro_classes', JSON.stringify(updated));
      return updated;
    });

    try {
      await supabaseService.saveClass(className);
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
    }
  };

  const handleRemoveClass = async (className: string) => {
    if(confirm(`Padam kelas ${className}? Semua data pelajar dalam kelas ini akan kekal tetapi tanpa rujukan kelas.`)) {
      setSyncStatus('syncing');
      setClasses(prev => {
        const updated = prev.filter(c => c !== className);
        localStorage.setItem('hadirpro_classes', JSON.stringify(updated));
        return updated;
      });

      try {
        await supabaseService.deleteClass(className);
        setSyncStatus('synced');
      } catch (err) {
        setSyncStatus('error');
      }
    }
  };

  const handleImportStudents = async (newStudents: Student[]) => {
    setSyncStatus('syncing');
    setStudents(newStudents);
    localStorage.setItem('hadirpro_students', JSON.stringify(newStudents));
    
    const newClasses = [...new Set(newStudents.map(s => s.class))];
    setClasses(newClasses);
    localStorage.setItem('hadirpro_classes', JSON.stringify(newClasses));

    try {
      // For imports, we might need a batch operation (handled by upsert in service)
      await Promise.all([
        supabaseService.saveAttendanceRecords([]), // placeholder or cleanup if needed
        ...newStudents.map(s => supabaseService.saveStudent(s)),
        ...newClasses.map(c => supabaseService.saveClass(c))
      ]);
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
    }
  };

  if (!currentUser || !currentUserRole) {
    return <Login onLogin={handleLogin} existingClasses={classes} />;
  }

  const filteredStudents = currentUserRole === 'admin' 
    ? students 
    : students.filter(s => s.class === currentUserClass);

  const filteredRecords = currentUserRole === 'admin'
    ? records
    : records.filter(r => {
        const student = students.find(s => s.id === r.studentId);
        return student?.class === currentUserClass;
      });

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      userName={currentUser} 
      userRole={currentUserRole}
      userClass={currentUserClass}
      onLogout={handleLogout}
    >
      <div className="mb-4 flex justify-end">
        <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
          syncStatus === 'synced' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
          syncStatus === 'syncing' ? 'bg-amber-50 text-amber-600 border-amber-100 animate-pulse-soft' :
          syncStatus === 'error' ? 'bg-rose-50 text-rose-600 border-rose-100' :
          'bg-slate-100 text-slate-400 border-slate-200'
        }`}>
          <i className={`fas ${
            syncStatus === 'synced' ? 'fa-cloud-check' :
            syncStatus === 'syncing' ? 'fa-sync fa-spin' :
            syncStatus === 'error' ? 'fa-exclamation-triangle' :
            'fa-cloud'
          }`}></i>
          <span>{syncStatus === 'synced' ? 'Cloud Synced' : syncStatus === 'syncing' ? 'Syncing...' : syncStatus === 'error' ? 'Sync Error' : 'Local Mode'}</span>
        </div>
      </div>

      {activeTab === 'dashboard' && <Dashboard students={filteredStudents} records={filteredRecords} />}
      {activeTab === 'mark' && <AttendanceMarking students={filteredStudents} records={records} onSave={handleSaveAttendance} />}
      {activeTab === 'history' && <HistoryReport students={filteredStudents} records={filteredRecords} />}
      {activeTab === 'ai' && <AIAssistant students={filteredStudents} records={filteredRecords} />}
      {activeTab === 'management' && (
        <Management 
          role={currentUserRole}
          userClass={currentUserClass}
          students={filteredStudents} 
          classes={currentUserRole === 'admin' ? classes : [currentUserClass!]}
          onAddStudent={handleAddStudent} 
          onRemoveStudent={handleRemoveStudent}
          onAddClass={handleAddClass}
          onRemoveClass={handleRemoveClass}
          onImportStudents={handleImportStudents}
        />
      )}
    </Layout>
  );
};

export default App;
