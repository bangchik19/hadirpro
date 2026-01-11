
import React, { useState, useEffect, useMemo } from 'react';
import { Student, AttendanceRecord, AttendanceStatus } from '../types';

interface AttendanceMarkingProps {
  students: Student[];
  records: AttendanceRecord[];
  onSave: (newRecords: AttendanceRecord[]) => void;
}

const AttendanceMarking: React.FC<AttendanceMarkingProps> = ({ students, records, onSave }) => {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [localRecords, setLocalRecords] = useState<Record<string, AttendanceStatus>>({});
  const [expandedClasses, setExpandedClasses] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const existing = records.filter(r => r.date === selectedDate);
    const map: Record<string, AttendanceStatus> = {};
    existing.forEach(r => { map[r.studentId] = r.status; });
    setLocalRecords(map);
  }, [selectedDate, records]);

  const toggleClass = (className: string) => {
    setExpandedClasses(prev => ({
      ...prev,
      [className]: !prev[className]
    }));
  };

  // Group and Sort Students
  const groupedStudents = useMemo(() => {
    const groups: Record<string, Student[]> = {};
    
    const sortedStudents = [...students].sort((a, b) => {
      // 1. Sort by Class Name
      if (a.class !== b.class) return a.class.localeCompare(b.class);
      
      // 2. Sort strictly by Name (Alphabetical)
      return a.name.localeCompare(b.name);
    });

    sortedStudents.forEach(student => {
      if (!groups[student.class]) groups[student.class] = [];
      groups[student.class].push(student);
    });

    return groups;
  }, [students]);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setLocalRecords(prev => ({ ...prev, [studentId]: status }));
  };

  const markClassAllPresent = (className: string) => {
    const classStudents = groupedStudents[className] || [];
    const newRecords = { ...localRecords };
    classStudents.forEach(s => {
      newRecords[s.id] = AttendanceStatus.PRESENT;
    });
    setLocalRecords(newRecords);
  };

  const handleSave = () => {
    const finalRecords: AttendanceRecord[] = Object.entries(localRecords).map(([studentId, status]) => ({
      id: Math.random().toString(36).substring(2, 11),
      studentId,
      date: selectedDate,
      status: status as AttendanceStatus
    }));
    onSave(finalRecords);
    alert('Kehadiran telah disimpan!');
  };

  const sortedClasses = Object.keys(groupedStudents).sort();

  return (
    <div className="space-y-6">
      {/* Date & Global Actions */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center shadow-inner">
            <i className="fas fa-calendar-day text-xl"></i>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tarikh Rekod</label>
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="font-bold text-slate-800 text-lg focus:outline-none bg-transparent"
            />
          </div>
        </div>
        <div className="flex space-x-3 w-full md:w-auto">
          <button 
            onClick={() => {
              const allPresent: Record<string, AttendanceStatus> = {};
              students.forEach(s => allPresent[s.id] = AttendanceStatus.PRESENT);
              setLocalRecords(allPresent);
            }}
            className="flex-1 md:flex-none px-6 py-3 text-sm font-bold text-indigo-600 bg-white border border-indigo-100 rounded-xl hover:bg-indigo-50 transition-all shadow-sm"
          >
            Tanda Semua Hadir
          </button>
          <button 
            onClick={handleSave}
            className="flex-1 md:flex-none px-10 py-3 text-sm font-bold text-white bg-indigo-600 rounded-xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            Simpan Semua Rekod
          </button>
        </div>
      </div>

      {/* Class Folders */}
      <div className="space-y-6">
        {sortedClasses.length > 0 ? sortedClasses.map((className) => (
          <div key={className} className="bg-white rounded-[2rem] shadow-md border border-slate-200 overflow-hidden transition-all hover:shadow-lg">
            <div className="flex items-center w-full">
              <button 
                onClick={() => toggleClass(className)}
                className="flex-1 px-8 py-7 flex items-center justify-between hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center">
                  <div className={`w-16 h-16 rounded-2xl ${expandedClasses[className] ? 'bg-indigo-600 text-white rotate-3' : 'bg-indigo-50 text-indigo-600'} flex items-center justify-center mr-6 transition-all shadow-sm`}>
                    <i className={`fas ${expandedClasses[className] ? 'fa-folder-open' : 'fa-folder'} text-3xl`}></i>
                  </div>
                  <div className="text-left">
                    <p className="font-black text-slate-800 text-2xl uppercase tracking-tighter">{className}</p>
                    <p className="text-xs text-slate-500 font-bold mt-1 bg-slate-100 px-2 py-0.5 rounded-full inline-block">
                      {groupedStudents[className].length} Pelajar • {groupedStudents[className].filter(s => localRecords[s.id]).length}/{groupedStudents[className].length} Selesai
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <i className={`fas fa-chevron-${expandedClasses[className] ? 'up' : 'down'} text-slate-300 text-xl transition-transform duration-300`}></i>
                </div>
              </button>
              
              {!expandedClasses[className] && (
                <button 
                  onClick={() => markClassAllPresent(className)}
                  className="mr-8 px-5 py-3 text-xs font-black text-emerald-600 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition-colors hidden md:flex items-center space-x-2 border border-emerald-100"
                >
                  <i className="fas fa-check-double"></i>
                  <span>HADIR SEMUA</span>
                </button>
              )}
            </div>

            {expandedClasses[className] && (
              <div className="border-t border-slate-100 overflow-x-auto bg-slate-50/20">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50/50 text-slate-400 text-[10px] uppercase tracking-widest border-b border-slate-100">
                      <th className="px-8 py-4 font-bold w-20">No</th>
                      <th className="px-8 py-4 font-bold">Nama Pelajar</th>
                      <th className="px-8 py-4 font-bold text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {groupedStudents[className].map((student, idx) => (
                      <tr key={student.id} className="hover:bg-white transition-colors group">
                        <td className="px-8 py-5 text-xs text-slate-400 font-black">{idx + 1}</td>
                        <td className="px-8 py-5">
                          <div className="flex items-center">
                            <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 border-2 border-white flex items-center justify-center mr-4 font-bold text-sm shadow-sm group-hover:scale-110 transition-transform">
                              <i className="fas fa-user text-xs"></i>
                            </div>
                            <div>
                              <span className="text-base font-bold text-slate-700 block">{student.name}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex justify-center items-center space-x-2">
                            <StatusButton 
                              status={AttendanceStatus.PRESENT} 
                              active={localRecords[student.id] === AttendanceStatus.PRESENT}
                              onClick={() => handleStatusChange(student.id, AttendanceStatus.PRESENT)}
                            />
                            <StatusButton 
                              status={AttendanceStatus.ABSENT} 
                              active={localRecords[student.id] === AttendanceStatus.ABSENT}
                              onClick={() => handleStatusChange(student.id, AttendanceStatus.ABSENT)}
                            />
                            <StatusButton 
                              status={AttendanceStatus.LATE} 
                              active={localRecords[student.id] === AttendanceStatus.LATE}
                              onClick={() => handleStatusChange(student.id, AttendanceStatus.LATE)}
                            />
                            <StatusButton 
                              status={AttendanceStatus.SICK} 
                              active={localRecords[student.id] === AttendanceStatus.SICK}
                              onClick={() => handleStatusChange(student.id, AttendanceStatus.SICK)}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-indigo-50/20">
                      <td colSpan={3} className="px-8 py-4 text-right">
                         <button 
                          onClick={() => markClassAllPresent(className)}
                          className="text-xs font-black text-indigo-600 hover:text-indigo-800 uppercase tracking-widest flex items-center justify-end w-full space-x-2"
                        >
                          <i className="fas fa-check-double"></i>
                          <span>Tanda Semua Pelajar {className} Sebagai Hadir</span>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )) : (
          <div className="bg-white p-20 rounded-[2.5rem] border border-dashed border-slate-300 text-center shadow-inner">
            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="fas fa-users-slash text-5xl text-slate-200"></i>
            </div>
            <p className="text-slate-500 font-black text-xl">Tiada Folder Kelas</p>
            <p className="text-sm text-slate-400 mt-2 max-w-xs mx-auto">Sila tambah maklumat pelajar dalam tab Pengurusan untuk melihat folder kelas di sini.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const StatusButton = ({ status, active, onClick }: { status: AttendanceStatus, active: boolean, onClick: () => void }) => {
  const configs = {
    [AttendanceStatus.PRESENT]: {
      active: 'bg-emerald-500 text-white border-emerald-600 shadow-md scale-105',
      inactive: 'bg-white text-emerald-600 border-slate-200 hover:bg-emerald-50 hover:border-emerald-200',
      label: 'H'
    },
    [AttendanceStatus.ABSENT]: {
      active: 'bg-rose-500 text-white border-rose-600 shadow-md scale-105',
      inactive: 'bg-white text-rose-600 border-slate-200 hover:bg-rose-50 hover:border-rose-200',
      label: 'TH'
    },
    [AttendanceStatus.LATE]: {
      active: 'bg-amber-500 text-white border-amber-600 shadow-md scale-105',
      inactive: 'bg-white text-amber-600 border-slate-200 hover:bg-amber-50 hover:border-amber-200',
      label: 'L'
    },
    [AttendanceStatus.SICK]: {
      active: 'bg-violet-500 text-white border-violet-600 shadow-md scale-105',
      inactive: 'bg-white text-violet-600 border-slate-200 hover:bg-violet-50 hover:border-violet-200',
      label: 'S'
    },
  };

  const config = configs[status];

  return (
    <button 
      onClick={onClick}
      title={status}
      className={`w-11 h-11 rounded-xl border-2 text-xs font-black transition-all duration-300 flex items-center justify-center ${active ? config.active : config.inactive}`}
    >
      {config.label}
    </button>
  );
};

export default AttendanceMarking;
