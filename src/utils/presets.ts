import { DAYS_OF_WEEK, DayName, PresetProfile, ScheduleSlot, WeekSchedule } from '@/types/bell';

export function createEmptyDaySlots(): ScheduleSlot[] {
  return [];
}

export function createEmptyWeekSchedule(): WeekSchedule {
  return {
    Minggu: [],
    Senin: [],
    Selasa: [],
    Rabu: [],
    Kamis: [],
    "Jum'at": [],
    Sabtu: [],
  };
}

function makeWeekdaySlots(entries: Array<[string, number, string]>): ScheduleSlot[] {
  return entries.map(([time, mp3, label], idx) => ({
    slot: idx + 1,
    time,
    mp3,
    enabled: true,
    label,
  }));
}

const normalWeekday = makeWeekdaySlots([
  ['07:00', 3, 'Masuk Kelas'],
  ['07:45', 19, 'Jam Pelajaran Ke-2'],
  ['08:30', 20, 'Jam Pelajaran Ke-3'],
  ['09:15', 7, 'Istirahat 1'],
  ['09:30', 9, 'Masuk Setelah Istirahat'],
  ['10:15', 22, 'Jam Pelajaran Ke-5'],
  ['11:00', 23, 'Jam Pelajaran Ke-6'],
  ['11:45', 32, 'Bel Sholat Dzuhur'],
  ['12:30', 12, 'Masuk Setelah Istirahat 2'],
  ['13:15', 14, 'Jam Pulang Senin - Jum\'at'],
]);

const fridayNormal = makeWeekdaySlots([
  ['07:00', 3, 'Masuk Kelas'],
  ['07:45', 19, 'Jam Pelajaran Ke-2'],
  ['08:30', 20, 'Jam Pelajaran Ke-3'],
  ['09:15', 7, 'Istirahat'],
  ['09:30', 9, 'Masuk Setelah Istirahat'],
  ['10:15', 22, 'Jam Pelajaran Ke-5'],
  ['11:00', 14, 'Jam Pulang Senin - Jum\'at'],
]);

const examWeekday = makeWeekdaySlots([
  ['07:30', 43, 'Masuk Ruang Ujian'],
  ['07:35', 45, 'Ujian Di Mulai'],
  ['09:05', 49, 'Ujian Selesai (Sesi 1)'],
  ['09:30', 43, 'Masuk Ruang Ujian (Sesi 2)'],
  ['11:00', 49, 'Ujian Selesai'],
]);

const ramadhanWeekday = makeWeekdaySlots([
  ['07:30', 3, 'Masuk Kelas (Ramadhan)'],
  ['08:05', 19, 'Jam Pelajaran Ke-2'],
  ['08:40', 20, 'Jam Pelajaran Ke-3'],
  ['09:15', 7, 'Istirahat'],
  ['09:30', 9, 'Masuk Setelah Istirahat'],
  ['10:05', 22, 'Jam Pelajaran Ke-5'],
  ['10:40', 23, 'Jam Pelajaran Ke-6'],
  ['11:15', 14, 'Jam Pulang Lebih Awal'],
]);

function fillWeek(
  monThu: ScheduleSlot[],
  fri: ScheduleSlot[],
  sat: ScheduleSlot[] = []
): WeekSchedule {
  const week = createEmptyWeekSchedule();
  (['Senin', 'Selasa', 'Rabu', 'Kamis'] as DayName[]).forEach((d) => {
    week[d] = monThu.map((s) => ({ ...s }));
  });
  week["Jum'at"] = fri.map((s) => ({ ...s }));
  week.Sabtu = sat.map((s) => ({ ...s }));
  return week;
}

export const DEFAULT_PRESETS: PresetProfile[] = [
  {
    id: 'normal',
    name: 'Jadwal Normal',
    description: 'Jadwal KBM reguler Senin–Sabtu (45 menit/jam pelajaran).',
    schedule: fillWeek(normalWeekday, fridayNormal, normalWeekday),
  },
  {
    id: 'ujian',
    name: 'Jadwal Ujian (PTS/PAS)',
    description: 'Jadwal ringkas 2 sesi ujian per hari.',
    schedule: fillWeek(examWeekday, examWeekday, examWeekday),
  },
  {
    id: 'ramadhan',
    name: 'Jadwal Ramadhan',
    description: 'Durasi jam pelajaran dipersingkat 35 menit & pulang lebih awal.',
    schedule: fillWeek(ramadhanWeekday, ramadhanWeekday, ramadhanWeekday),
  },
];

export function cloneWeekSchedule(schedule: WeekSchedule): WeekSchedule {
  const copy = createEmptyWeekSchedule();
  for (const day of DAYS_OF_WEEK) {
    copy[day] = (schedule[day] || []).map((slot, idx) => ({
      ...slot,
      slot: idx + 1,
    }));
  }
  return copy;
}
