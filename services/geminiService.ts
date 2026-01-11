
import { GoogleGenAI } from "@google/genai";
import { Student, AttendanceRecord } from "../types";

export class GeminiService {
  // Methods initialize GoogleGenAI internally to ensure the most recent API key is used
  // and follow the direct usage pattern of process.env.API_KEY.

  async analyzeAttendance(students: Student[], records: AttendanceRecord[]) {
    // Initializing a new instance per request to ensure use of the correct environment variables
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const dataString = JSON.stringify({ students, records });
    
    const prompt = `Analisis data kehadiran berikut dalam Bahasa Melayu. Berikan ringkasan statistik, kenalpasti pelajar yang kerap tidak hadir atau lewat, dan berikan 3 cadangan untuk meningkatkan kehadiran kelas ini. 
    Data: ${dataString}`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          temperature: 0.7,
        },
      });
      return response.text;
    } catch (error) {
      console.error("Error analyzing attendance:", error);
      return "Maaf, ralat berlaku semasa menganalisis data.";
    }
  }

  async getChatResponse(message: string, context: string) {
    try {
      // Initializing a new instance per request to ensure use of the correct environment variables
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const chat = ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
          systemInstruction: 'Anda adalah pembantu pintar untuk sistem kehadiran sekolah "HadirPro". Jawab soalan dalam Bahasa Melayu yang sopan dan ringkas. Gunakan konteks data kehadiran yang diberikan jika perlu.',
        },
      });

      const response = await chat.sendMessage({ 
        message: `Konteks Kehadiran Semasa: ${context}\n\nSoalan Pengguna: ${message}` 
      });
      return response.text;
    } catch (error) {
      console.error("Error getting chat response:", error);
      return "Maaf, saya tidak dapat menjawab soalan itu buat masa ini.";
    }
  }
}

export const geminiService = new GeminiService();
