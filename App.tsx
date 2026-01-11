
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

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<string[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<UserRole | null>(null);
  const [currentUserClass, setCurrentUserClass] = useState<string | null>(null);

  // Load from local storage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('hadirpro_user');
    const savedRole = localStorage.getItem('hadirpro_role') as UserRole;
    const savedClass = localStorage.getItem('hadirpro_class');
    const savedRecords = localStorage.getItem('hadirpro_records');
    const savedStudents = localStorage.getItem('hadirpro_students');
    const savedClasses = localStorage.getItem('hadirpro_classes');
    
    if (savedUser && savedRole) {
      setCurrentUser(savedUser);
      setCurrentUserRole(savedRole);
      setCurrentUserClass(savedClass);
    }
    
    if (savedRecords) {
      setRecords(JSON.parse(savedRecords));
    } else {
      setRecords(INITIAL_ATTENDANCE);
    }

    if (savedStudents) {
      setStudents(JSON.parse(savedStudents));
    } else {
      setStudents(MOCK_STUDENTS);
    }

    if (savedClasses) {
      setClasses(JSON.parse(savedClasses));
    } else {
      const initialClasses = [...new Set(MOCK_STUDENTS.map(s => s.class))];
      if (initialClasses.length === 0) initialClasses.push('Umum');
      setClasses(initialClasses);
    }
  }, []);

  const handleLogin = (name: string, role: UserRole, userClass: string) => {
    setCurrentUser(name);
    setCurrentUserRole(role);
    setCurrentUserClass(userClass);
    setActiveTab('dashboard'); // Kembali ke dashboard bila masuk
    localStorage.setItem('hadirpro_user', name);
    localStorage.setItem('hadirpro_role', role);
    localStorage.setItem('hadirpro_class', userClass);
    
    // If the class doesn't exist yet, add it automatically
    if (role === 'user' && userClass && !classes.includes(userClass)) {
      handleAddClass(userClass);
    }
  };

  const handleLogout = () => {
    if (confirm('Adakah anda pasti untuk log keluar?')) {
      setCurrentUser(null);
      setCurrentUserRole(null);
      setCurrentUserClass(null);
      setActiveTab('dashboard'); // Reset tab untuk sesi depan
      localStorage.removeItem('hadirpro_user');
      localStorage.removeItem('hadirpro_role');
      localStorage.removeItem('hadirpro_class');
    }
  };

  const handleSaveAttendance = (newRecords: AttendanceRecord[]) => {
    setRecords(prev => {
      const datesToUpdate = [...new Set(newRecords.map(r => r.date))];
      const filtered = prev.filter(r => !datesToUpdate.includes(r.date));
      const updated = [...filtered, ...newRecords];
      localStorage.setItem('hadirpro_records', JSON.stringify(updated));
      return updated;
    });
  };

  const handleAddStudent = (student: Student) => {
    setStudents(prev => {
      const updated = [...prev, student];
      localStorage.setItem('hadirpro_students', JSON.stringify(updated));
      return updated;
    });
  };

  const handleRemoveStudent = (id: string) => {
    if(confirm('Padam pelajar ini?')) {
      setStudents(prev => {
        const updated = prev.filter(s => s.id !== id);
        localStorage.setItem('hadirpro_students', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const handleAddClass = (className: string) => {
    setClasses(prev => {
      if (prev.includes(className)) return prev;
      const updated = [...prev, className];
      localStorage.setItem('hadirpro_classes', JSON.stringify(updated));
      return updated;
    });
  };

  const handleRemoveClass = (className: string) => {
    if(confirm(`Padam kelas ${className}? Semua data pelajar dalam kelas ini akan kekal tetapi tanpa rujukan kelas.`)) {
      setClasses(prev => {
        const updated = prev.filter(c => c !== className);
        localStorage.setItem('hadirpro_classes', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const handleImportStudents = (newStudents: Student[]) => {
    setStudents(newStudents);
    localStorage.setItem('hadirpro_students', JSON.stringify(newStudents));
    const newClasses = [...new Set(newStudents.map(s => s.class))];
    setClasses(newClasses);
    localStorage.setItem('hadirpro_classes', JSON.stringify(newClasses));
  };

  if (!currentUser || !currentUserRole) {
    return <Login onLogin={handleLogin} existingClasses={classes} />;
  }

  // Filter students and records for non-admin users based on their assigned class
  const filteredStudents = currentUserRole === 'admin' 
    ? students 
    : students.filter(s => s.class === currentUserClass);

  const filteredRecords = currentUserRole === 'admin'
    ? records
    : records.filter(r => {
        const student = students.find(s => s.id === r.studentId);
        return student?.class === currentUserClass;
      });

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard students={filteredStudents} records={filteredRecords} />;
      case 'mark':
        return <AttendanceMarking students={filteredStudents} records={records} onSave={handleSaveAttendance} />;
      case 'history':
        return <HistoryReport students={filteredStudents} records={filteredRecords} />;
      case 'ai':
        return <AIAssistant students={filteredStudents} records={filteredRecords} />;
      case 'management':
        return (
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
        );
      default:
        return <Dashboard students={filteredStudents} records={filteredRecords} />;
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      userName={currentUser} 
      userRole={currentUserRole}
      userClass={currentUserClass}
      onLogout={handleLogout}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;
