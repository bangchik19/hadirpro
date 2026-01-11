import React, { useState } from 'react';
import { Student, AttendanceRecord, AttendanceStatus } from '../types';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

// Fix: Module augmentation for 'jspdf' can cause errors if types aren't correctly mapped.
// We remove the declaration and use type casting at usage sites instead.

interface HistoryReportProps {
  students: Student[];
  records: AttendanceRecord[];
}

const HistoryReport: React.FC<HistoryReportProps> = ({ students, records }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isGenerating, setIsGenerating] = useState(false);

  const filteredRecords = records.filter(r => {
    const student = students.find(s => s.id === r.studentId);
    const matchesSearch = student?.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = statusFilter === 'ALL' || r.status === statusFilter;
    return matchesSearch && matchesFilter;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handlePrintPDF = async () => {
    if (filteredRecords.length === 0) return;
    
    setIsGenerating(true);
    try {
      const doc = new jsPDF();
      const today = new Date().toLocaleDateString('ms-MY', { day: '2-digit', month: 'long', year: 'numeric' });

      // Title & Branding
      doc.setFontSize(22);
      doc.setTextColor(79, 70, 229); // Indigo-600
      doc.text('HADIRPRO', 14, 20);
      
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139); // Slate-500
      doc.text('SISTEM PENGURUSAN KEHADIRAN PINTAR', 14, 28);
      
      doc.setDrawColor(226, 232, 240); // Slate-200
      doc.line(14, 32, 196, 32);

      // Report Header Info
      doc.setFontSize(14);
      doc.setTextColor(30, 41, 59); // Slate-800
      doc.text('LAPORAN KEHADIRAN PELAJAR', 14, 45);
      
      doc.setFontSize(10);
      doc.setTextColor(71, 85, 105); // Slate-600
      doc.text(`Tarikh Cetakan: ${today}`, 14, 52);
      doc.text(`Jumlah Rekod: ${filteredRecords.length}`, 14, 58);

      // Prepare Data for Table
      const tableColumn = ["Tarikh", "Nama Pelajar", "Kelas", "Status"];
      const tableRows = filteredRecords.map(record => {
        const student = students.find(s => s.id === record.studentId);
        return [
          new Date(record.date).toLocaleDateString('ms-MY', { day: '2-digit', month: 'short', year: 'numeric' }),
          student?.name || 'N/A',
          student?.class || 'N/A',
          record.status
        ];
      });

      // Generate Table
      // Fix: Cast doc to any to access autoTable provided by jspdf-autotable plugin
      (doc as any).autoTable({
        startY: 65,
        head: [tableColumn],
        body: tableRows,
        theme: 'striped',
        headStyles: {
          fillColor: [79, 70, 229],
          textColor: [255, 255, 255],
          fontSize: 10,
          fontStyle: 'bold',
          halign: 'left'
        },
        styles: {
          fontSize: 9,
          cellPadding: 3,
          textColor: [51, 65, 85],
          lineColor: [241, 245, 249]
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252]
        }
      });

      // Add Footer
      const pageCount = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184); // Slate-400
        doc.text(
          `Halaman ${i} daripada ${pageCount} - HadirPro Premium Edition`,
          doc.internal.pageSize.width / 2,
          doc.internal.pageSize.height - 10,
          { align: 'center' }
        );
      }

      // Download PDF
      doc.save(`HadirPro_Laporan_${new Date().getTime()}.pdf`);
    } catch (err) {
      console.error('PDF generation error:', err);
      alert('Terdapat ralat semasa menjana PDF. Sila cuba lagi.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 items-center">
        <div className="flex-1 relative w-full">
          <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
          <input 
            type="text" 
            placeholder="Cari nama pelajar..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50/50 transition-all"
          />
        </div>
        <div className="flex space-x-2 w-full md:w-auto">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50/50 cursor-pointer appearance-none pr-10 relative bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2394A3B8%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:1.25rem_1.25rem] bg-[right_0.75rem_center] bg-no-repeat"
          >
            <option value="ALL">Semua Status</option>
            <option value={AttendanceStatus.PRESENT}>Hadir</option>
            <option value={AttendanceStatus.ABSENT}>Tidak Hadir</option>
            <option value={AttendanceStatus.LATE}>Lewat</option>
            <option value={AttendanceStatus.SICK}>Sakit</option>
          </select>
          <button 
            onClick={handlePrintPDF}
            disabled={isGenerating || filteredRecords.length === 0}
            className={`px-6 py-3 rounded-xl font-bold flex items-center justify-center space-x-2 transition-all active:scale-95 ${
              isGenerating || filteredRecords.length === 0
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100'
            }`}
          >
            {isGenerating ? (
              <i className="fas fa-spinner fa-spin"></i>
            ) : (
              <i className="fas fa-file-pdf"></i>
            )}
            <span className="hidden sm:inline">Cetak Laporan</span>
            <span className="sm:hidden">Cetak</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[10px] uppercase tracking-widest">
                <th className="px-6 py-4 font-black">Tarikh</th>
                <th className="px-6 py-4 font-black">Nama Pelajar</th>
                <th className="px-6 py-4 font-black">Kelas</th>
                <th className="px-6 py-4 font-black">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.length > 0 ? (
                filteredRecords.map((record) => {
                  const student = students.find(s => s.id === record.studentId);
                  return (
                    <tr key={record.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4 text-sm font-bold text-slate-600">
                        {new Date(record.date).toLocaleDateString('ms-MY', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-bold text-slate-700 uppercase">{student?.name}</span>
                      </td>
                      <td className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-tighter">{student?.class}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                          record.status === AttendanceStatus.PRESENT ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                          record.status === AttendanceStatus.ABSENT ? 'bg-rose-50 text-rose-600 border border-rose-100' :
                          record.status === AttendanceStatus.LATE ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                          'bg-violet-50 text-violet-600 border border-violet-100'
                        }`}>
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center text-slate-400">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-folder-open text-3xl text-slate-200"></i>
                    </div>
                    <p className="font-bold text-slate-400">Tiada rekod dijumpai.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default HistoryReport;