
import { createClient } from '@supabase/supabase-js';
import { Student, AttendanceRecord } from '../types';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';

export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const supabaseService = {
  async getStudents(): Promise<Student[]> {
    if (!supabase) return [];
    const { data, error } = await supabase.from('students').select('*');
    if (error) throw error;
    return data || [];
  },

  async saveStudent(student: Student) {
    if (!supabase) return;
    const { error } = await supabase.from('students').upsert(student);
    if (error) throw error;
  },

  async deleteStudent(id: string) {
    if (!supabase) return;
    const { error } = await supabase.from('students').delete().eq('id', id);
    if (error) throw error;
  },

  async getAttendanceRecords(): Promise<AttendanceRecord[]> {
    if (!supabase) return [];
    const { data, error } = await supabase.from('attendance_records').select('*');
    if (error) throw error;
    return data || [];
  },

  async saveAttendanceRecords(records: AttendanceRecord[]) {
    if (!supabase) return;
    // We use upsert to handle updates and inserts
    const { error } = await supabase.from('attendance_records').upsert(records);
    if (error) throw error;
  },

  async getClasses(): Promise<string[]> {
    if (!supabase) return [];
    const { data, error } = await supabase.from('classes').select('name');
    if (error) throw error;
    return (data || []).map(c => c.name);
  },

  async saveClass(name: string) {
    if (!supabase) return;
    const { error } = await supabase.from('classes').upsert({ name });
    if (error) throw error;
  },

  async deleteClass(name: string) {
    if (!supabase) return;
    const { error } = await supabase.from('classes').delete().eq('name', name);
    if (error) throw error;
  }
};
