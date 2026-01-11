
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Student, AttendanceRecord, AttendanceStatus } from '../types';

interface DashboardProps {
  students: Student[];
  records: AttendanceRecord[];
}

const Dashboard: React.FC<DashboardProps> = ({ students, records }) => {
  const today = new Date().toISOString().split('T')[0];
  const todayRecords = records.filter(r => r.date === today);
  
  const stats = {
    total: students.length,
    present: todayRecords.filter(r => r.status === AttendanceStatus.PRESENT).length,
    absent: todayRecords.filter(r => r.status === AttendanceStatus.ABSENT).length,
    late: todayRecords.filter(r => r.status === AttendanceStatus.LATE).length,
    sick: todayRecords.filter(r => r.status === AttendanceStatus.SICK).length,
  };

  const pieData = [
    { name: 'Hadir', value: stats.present, color: '#10B981' },
    { name: 'Tidak Hadir', value: stats.absent, color: '#EF4444' },
    { name: 'Lewat', value: stats.late, color: '#F59E0B' },
    { name: 'Sakit', value: stats.sick, color: '#8B5CF6' },
    { name: 'Belum Tanda', value: Math.max(0, stats.total - todayRecords.length), color: '#E2E8F0' },
  ];

  // Group by date for history chart
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  const chartData = last7Days.map(date => {
    const dayRecords = records.filter(r => r.date === date);
    return {
      date,
      present: dayRecords.filter(r => r.status === AttendanceStatus.PRESENT).length,
      absent: dayRecords.filter(r => r.status === AttendanceStatus.ABSENT).length,
      late: dayRecords.filter(r => r.status === AttendanceStatus.LATE).length,
      sick: dayRecords.filter(r => r.status === AttendanceStatus.SICK).length,
    };
  });

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard label="Jumlah Pelajar" value={stats.total} icon="fa-users" color="bg-blue-500" />
        <StatCard label="Hadir" value={stats.present} icon="fa-user-check" color="bg-emerald-500" />
        <StatCard label="Tidak Hadir" value={stats.absent} icon="fa-user-times" color="bg-rose-500" />
        <StatCard label="Lewat" value={stats.late} icon="fa-clock" color="bg-amber-500" />
        <StatCard label="Sakit" value={stats.sick} icon="fa-hand-holding-medical" color="bg-violet-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Prestasi Kehadiran Mingguan</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94A3B8', fontSize: 12 }} 
                  tickFormatter={(str) => new Date(str).toLocaleDateString('ms-MY', { weekday: 'short' })}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="present" fill="#10B981" radius={[4, 4, 0, 0]} name="Hadir" />
                <Bar dataKey="absent" fill="#EF4444" radius={[4, 4, 0, 0]} name="Tidak Hadir" />
                <Bar dataKey="late" fill="#F59E0B" radius={[4, 4, 0, 0]} name="Lewat" />
                <Bar dataKey="sick" fill="#8B5CF6" radius={[4, 4, 0, 0]} name="Sakit" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Breakdown */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Status Hari Ini</h3>
          <div className="h-56 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {pieData.filter(d => d.name !== 'Belum Tanda' || d.value > 0).map((item) => (
              <div key={item.name} className="flex justify-between items-center text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-slate-600">{item.name}</span>
                </div>
                <span className="font-semibold">{item.value} orang</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon, color }: { label: string, value: number, icon: string, color: string }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
    <div>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
    </div>
    <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center text-white shadow-lg`}>
      <i className={`fas ${icon} text-xl`}></i>
    </div>
  </div>
);

export default Dashboard;
