
import React, { useState, useRef, useEffect } from 'react';
import { geminiService } from '../services/geminiService';
import { Student, AttendanceRecord } from '../types';

interface AIAssistantProps {
  students: Student[];
  records: AttendanceRecord[];
}

const AIAssistant: React.FC<AIAssistantProps> = ({ students, records }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', content: string }[]>([
    { role: 'ai', content: 'Hai! Saya HadirPro AI. Ada apa yang boleh saya bantu anda hari ini mengenai data kehadiran kelas anda?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, analysis]);

  const handleAnalysis = async () => {
    setLoading(true);
    const result = await geminiService.analyzeAttendance(students, records);
    setAnalysis(result);
    setLoading(false);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    const context = `Terdapat ${students.length} pelajar. Rekod: ${JSON.stringify(records.slice(-20))}`;
    const aiResp = await geminiService.getChatResponse(userMsg, context);
    
    setMessages(prev => [...prev, { role: 'ai', content: aiResp || 'Maaf, saya menghadapi ralat.' }]);
    setLoading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-250px)]">
      {/* Smart Analysis Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-indigo-50/50">
          <div>
            <h3 className="font-bold text-slate-800">Analisis Kehadiran Pintar</h3>
            <p className="text-xs text-slate-500">AI merumuskan data keseluruhan anda</p>
          </div>
          <button 
            onClick={handleAnalysis}
            disabled={loading}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {loading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-magic mr-2"></i>}
            Jana Analisis
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1 prose prose-indigo max-w-none">
          {analysis ? (
            <div className="text-slate-700 whitespace-pre-wrap leading-relaxed">
              {analysis}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <i className="fas fa-microchip text-4xl mb-4"></i>
              <p>Klik butang 'Jana Analisis' untuk mendapatkan rumusan data kehadiran kelas anda.</p>
            </div>
          )}
        </div>
      </div>

      {/* Chat Assistant Section */}
      <div className="bg-slate-900 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
            <i className="fas fa-robot text-white text-sm"></i>
          </div>
          <h3 className="font-bold text-white">Sembang HadirPro AI</h3>
        </div>
        
        <div ref={scrollRef} className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-4 rounded-2xl text-sm ${
                msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-none'
              }`}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-slate-800 p-4 rounded-2xl rounded-tl-none border border-slate-700">
                <div className="flex space-x-1">
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75"></div>
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150"></div>
                </div>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="p-4 bg-slate-800/50 border-t border-slate-800">
          <div className="relative">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya soalan mengenai kehadiran..."
              className="w-full bg-slate-900 text-white pl-4 pr-12 py-3 rounded-xl border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
            />
            <button 
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center"
            >
              <i className="fas fa-paper-plane text-xs"></i>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AIAssistant;
