
export enum AttendanceStatus {
  PRESENT = 'HADIR',
  ABSENT = 'TIDAK HADIR',
  LATE = 'LEWAT',
  SICK = 'SAKIT'
}

export type UserRole = 'admin' | 'user';

export interface Student {
  id: string;
  name: string;
  class: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: AttendanceStatus;
  remarks?: string;
}

export interface AttendanceSummary {
  date: string;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  sickCount: number;
}
