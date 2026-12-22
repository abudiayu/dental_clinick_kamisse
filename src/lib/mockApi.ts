/**
 * mockApi.ts
 * Drop-in replacement for api.ts. All data lives in localStorage.
 * No network calls are made. Safe to use with an empty / broken store.
 *
 * Demo credentials (Auth.tsx reads DEMO_USERS directly):
 *   manager → demo@manager.local / demo
 *   nurse   → demo@nurse.local   / demo
 *   card    → demo@card.local    / demo
 */

// ─── Re-export all shared types so consumers never need to change imports ─────

export interface QueuePatient {
  id: string;
  queue_number: number;
  patient_name: string;
  treatment: string;
  status: "waiting" | "in_treatment" | "completed";
  started_at: string | null;
  completed_at: string | null;
  est_wait_seconds: number;
  created_at: string;
}

export interface NursePatientRow {
  id: string;
  card_number: string;
  full_name: string;
  age: number;
  gender: string;
  phone: string;
  email: string | null;
  telegram_id: string | null;
  address: string | null;
  emergency_contact: string | null;
  visit_date: string;
  card_fee: number;
  payment_status: "Paid" | "Partial" | "Unpaid";
  waiting_status: "Pending" | "Waiting" | "In Treatment" | "Completed";
  registered_at: string;
  service_type: string;
}

export type NewPatientPayload = Omit<
  NursePatientRow,
  "id" | "card_number" | "registered_at" | "waiting_status"
>;

export interface BookingPayload {
  full_name: string;
  phone: string;
  email?: string;
  service_type: string;
  preferred_date: string;
  message?: string;
}

export interface ExpenseRow {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
}

export interface ServiceRow {
  id: string;
  name: string;
  price: number;
  description: string;
  active: boolean;
}

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: "manager" | "nurse" | "card";
  created_at: string;
}

// ─── Demo user accounts ───────────────────────────────────────────────────────

export const DEMO_USERS: Array<StaffUser & { password: string }> = [
  { id: "demo-mgr-1", name: "Demo Manager",      email: "demo@manager.local", password: "demo", role: "manager", created_at: "2024-01-01T00:00:00Z" },
  { id: "demo-nrs-1", name: "Demo Nurse",         email: "demo@nurse.local",   password: "demo", role: "nurse",   created_at: "2024-01-01T00:00:00Z" },
  { id: "demo-crd-1", name: "Demo Card Staff",    email: "demo@card.local",    password: "demo", role: "card",    created_at: "2024-01-01T00:00:00Z" },
];

// ─── LocalStorage helpers ─────────────────────────────────────────────────────

function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStore<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // quota exceeded or private mode — silently ignore
  }
}

// Storage keys
const KEYS = {
  patients: "mock_patients",
  queue:    "mock_queue",
  expenses: "mock_expenses",
  services: "mock_services",
  staff:    "mock_staff",
  cardSeq:  "mock_card_seq",
  queueSeq: "mock_queue_seq",
};

// ─── ID helpers ───────────────────────────────────────────────────────────────

function uuid(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function nextCardNumber(): string {
  const seq = readStore<number>(KEYS.cardSeq, 1000);
  writeStore(KEYS.cardSeq, seq + 1);
  return `DC-${seq + 1}`;
}

function nextQueueNumber(): number {
  const seq = readStore<number>(KEYS.queueSeq, 0);
  writeStore(KEYS.queueSeq, seq + 1);
  return seq + 1;
}

// ─── Seed data ────────────────────────────────────────────────────────────────

const today = new Date().toISOString().slice(0, 10);
const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
const lastWeek  = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);

function isoNow(offsetMs = 0) {
  return new Date(Date.now() + offsetMs).toISOString();
}

const SEED_PATIENTS: NursePatientRow[] = [
  {
    id: "p-seed-1", card_number: "DC-1001", full_name: "Fatima Al-Hassan",
    age: 32, gender: "Female", phone: "+251912345678", email: "fatima@example.com",
    telegram_id: null, address: "Bole, Addis Ababa", emergency_contact: "+251911111111",
    visit_date: today, card_fee: 350, payment_status: "Paid",
    waiting_status: "Waiting", registered_at: isoNow(-3600000), service_type: "Cleaning",
  },
  {
    id: "p-seed-2", card_number: "DC-1002", full_name: "Ahmed Tesfaye",
    age: 45, gender: "Male", phone: "+251922345678", email: null,
    telegram_id: "@ahmed_t", address: "Kazanchis, Addis Ababa", emergency_contact: null,
    visit_date: today, card_fee: 500, payment_status: "Partial",
    waiting_status: "In Treatment", registered_at: isoNow(-5400000), service_type: "Root Canal",
  },
  {
    id: "p-seed-3", card_number: "DC-1003", full_name: "Meron Bekele",
    age: 28, gender: "Female", phone: "+251933345678", email: "meron@example.com",
    telegram_id: null, address: "Piassa, Addis Ababa", emergency_contact: "+251922222222",
    visit_date: today, card_fee: 200, payment_status: "Paid",
    waiting_status: "Completed", registered_at: isoNow(-7200000), service_type: "Consultation",
  },
  {
    id: "p-seed-4", card_number: "DC-1004", full_name: "Daniel Girma",
    age: 19, gender: "Male", phone: "+251944345678", email: null,
    telegram_id: null, address: "Merkato, Addis Ababa", emergency_contact: null,
    visit_date: yesterday, card_fee: 800, payment_status: "Unpaid",
    waiting_status: "Pending", registered_at: isoNow(-86400000), service_type: "Braces",
  },
  {
    id: "p-seed-5", card_number: "DC-1005", full_name: "Sara Yohannes",
    age: 36, gender: "Female", phone: "+251955345678", email: "sara@example.com",
    telegram_id: "@sara_y", address: "Lebu, Addis Ababa", emergency_contact: "+251933333333",
    visit_date: yesterday, card_fee: 450, payment_status: "Paid",
    waiting_status: "Completed", registered_at: isoNow(-172800000), service_type: "Whitening",
  },
  {
    id: "p-seed-6", card_number: "DC-1006", full_name: "Yonas Tadesse",
    age: 52, gender: "Male", phone: "+251966345678", email: null,
    telegram_id: null, address: "CMC, Addis Ababa", emergency_contact: null,
    visit_date: lastWeek, card_fee: 600, payment_status: "Paid",
    waiting_status: "Completed", registered_at: isoNow(-7 * 86400000), service_type: "Extraction",
  },
  {
    id: "p-seed-7", card_number: "DC-1007", full_name: "Hana Mulugeta",
    age: 24, gender: "Female", phone: "+251977345678", email: "hana@example.com",
    telegram_id: null, address: "Sarbet, Addis Ababa", emergency_contact: "+251944444444",
    visit_date: today, card_fee: 300, payment_status: "Paid",
    waiting_status: "Waiting", registered_at: isoNow(-1800000), service_type: "X-Ray",
  },
];

const SEED_QUEUE: QueuePatient[] = [
  {
    id: "q-seed-1", queue_number: 1, patient_name: "Ahmed Tesfaye",
    treatment: "Root Canal", status: "in_treatment",
    started_at: isoNow(-2700000), completed_at: null,
    est_wait_seconds: 0, created_at: isoNow(-5400000),
  },
  {
    id: "q-seed-2", queue_number: 2, patient_name: "Fatima Al-Hassan",
    treatment: "Cleaning", status: "waiting",
    started_at: null, completed_at: null,
    est_wait_seconds: 480, created_at: isoNow(-3600000),
  },
  {
    id: "q-seed-3", queue_number: 3, patient_name: "Hana Mulugeta",
    treatment: "X-Ray", status: "waiting",
    started_at: null, completed_at: null,
    est_wait_seconds: 960, created_at: isoNow(-1800000),
  },
  {
    id: "q-seed-4", queue_number: 4, patient_name: "Meron Bekele",
    treatment: "Consultation", status: "completed",
    started_at: isoNow(-7200000), completed_at: isoNow(-6000000),
    est_wait_seconds: 0, created_at: isoNow(-7200000),
  },
];

const SEED_EXPENSES: ExpenseRow[] = [
  { id: "e-seed-1", title: "Dental Supplies",    amount: 2500, category: "Supplies",    date: today },
  { id: "e-seed-2", title: "Staff Salaries",      amount: 15000, category: "Payroll",   date: today },
  { id: "e-seed-3", title: "Electricity Bill",    amount: 800,  category: "Utilities",  date: yesterday },
  { id: "e-seed-4", title: "X-Ray Film Rolls",    amount: 1200, category: "Supplies",   date: lastWeek },
  { id: "e-seed-5", title: "Office Rent",          amount: 5000, category: "Rent",       date: lastWeek },
];

const SEED_SERVICES: ServiceRow[] = [
  { id: "s-seed-1", name: "Consultation",   price: 200,  description: "Initial examination and diagnosis",           active: true },
  { id: "s-seed-2", name: "Cleaning",       price: 350,  description: "Professional teeth cleaning and polish",      active: true },
  { id: "s-seed-3", name: "Whitening",      price: 800,  description: "In-clinic teeth whitening session",           active: true },
  { id: "s-seed-4", name: "Extraction",     price: 600,  description: "Simple or surgical tooth extraction",         active: true },
  { id: "s-seed-5", name: "Root Canal",     price: 2500, description: "Full root canal treatment per tooth",         active: true },
  { id: "s-seed-6", name: "Braces",         price: 15000, description: "Traditional metal or ceramic braces",        active: true },
  { id: "s-seed-7", name: "Implants",       price: 20000, description: "Titanium dental implant placement",          active: true },
  { id: "s-seed-8", name: "X-Ray",          price: 300,  description: "Panoramic or periapical X-ray imaging",       active: true },
  { id: "s-seed-9", name: "Emergency Care", price: 500,  description: "Same-day emergency treatment",                active: true },
  { id: "s-seed-10", name: "Surgery",       price: 8000, description: "Oral and maxillofacial surgical procedures",  active: false },
];

/** Seed localStorage once — if the key is already present, do nothing */
function seedOnce(): void {
  if (!localStorage.getItem(KEYS.patients)) {
    writeStore(KEYS.patients, SEED_PATIENTS);
    writeStore(KEYS.cardSeq,  1007);
  }
  if (!localStorage.getItem(KEYS.queue)) {
    writeStore(KEYS.queue,    SEED_QUEUE);
    writeStore(KEYS.queueSeq, 4);
  }
  if (!localStorage.getItem(KEYS.expenses)) writeStore(KEYS.expenses, SEED_EXPENSES);
  if (!localStorage.getItem(KEYS.services)) writeStore(KEYS.services, SEED_SERVICES);
  if (!localStorage.getItem(KEYS.staff))    writeStore(KEYS.staff,    DEMO_USERS.map(({ password: _pw, ...u }) => u));
}

// Run seed immediately when the module loads
seedOnce();

// ─── Tiny async wrapper (keeps identical async API surface) ───────────────────
function ok<T>(value: T): Promise<T> {
  return Promise.resolve(value);
}

// ─── Queue API ────────────────────────────────────────────────────────────────

export const queueApi = {
  getToday: (): Promise<QueuePatient[]> => {
    const all = readStore<QueuePatient[]>(KEYS.queue, []);
    return ok(all.filter(q => q.status !== "completed"));
  },

  getCompletedToday: (): Promise<QueuePatient[]> => {
    const all = readStore<QueuePatient[]>(KEYS.queue, []);
    return ok(all.filter(q => q.status === "completed"));
  },

  add: (payload: { patient_name: string; treatment: string; est_wait_seconds?: number }): Promise<QueuePatient> => {
    const queue = readStore<QueuePatient[]>(KEYS.queue, []);
    const waitingCount = queue.filter(q => q.status === "waiting").length;
    const estSecs = payload.est_wait_seconds ?? waitingCount * 8 * 60;
    const entry: QueuePatient = {
      id:               uuid(),
      queue_number:     nextQueueNumber(),
      patient_name:     payload.patient_name,
      treatment:        payload.treatment,
      status:           "waiting",
      started_at:       null,
      completed_at:     null,
      est_wait_seconds: estSecs,
      created_at:       new Date().toISOString(),
    };
    writeStore(KEYS.queue, [entry, ...queue]);
    return ok(entry);
  },

  updateStatus: (id: string, status: "waiting" | "in_treatment" | "completed"): Promise<QueuePatient> => {
    const queue = readStore<QueuePatient[]>(KEYS.queue, []);
    const updated = queue.map(q => {
      if (q.id !== id) return q;
      return {
        ...q,
        status,
        started_at:   status === "in_treatment" ? new Date().toISOString() : q.started_at,
        completed_at: status === "completed"    ? new Date().toISOString() : q.completed_at,
      };
    });
    writeStore(KEYS.queue, updated);
    const entry = updated.find(q => q.id === id)!;
    return ok(entry);
  },
};

// ─── Patient API ──────────────────────────────────────────────────────────────

export const patientApi = {
  getAll: (search?: string): Promise<NursePatientRow[]> => {
    const all = readStore<NursePatientRow[]>(KEYS.patients, []);
    if (!search) return ok(all);
    const q = search.toLowerCase();
    return ok(all.filter(p =>
      p.full_name.toLowerCase().includes(q) ||
      p.card_number.toLowerCase().includes(q) ||
      p.phone.includes(q)
    ));
  },

  register: (payload: NewPatientPayload): Promise<NursePatientRow> => {
    const patients = readStore<NursePatientRow[]>(KEYS.patients, []);
    const row: NursePatientRow = {
      ...payload,
      id:             uuid(),
      card_number:    nextCardNumber(),
      waiting_status: "Pending",
      registered_at:  new Date().toISOString(),
    };
    writeStore(KEYS.patients, [row, ...patients]);
    return ok(row);
  },

  updatePayment: (id: string, payment_status: "Paid" | "Partial" | "Unpaid"): Promise<NursePatientRow> => {
    const patients = readStore<NursePatientRow[]>(KEYS.patients, []);
    const updated = patients.map(p => p.id === id ? { ...p, payment_status } : p);
    writeStore(KEYS.patients, updated);
    return ok(updated.find(p => p.id === id)!);
  },

  updateStatus: (id: string, waiting_status: "Pending" | "Waiting" | "In Treatment" | "Completed"): Promise<NursePatientRow> => {
    const patients = readStore<NursePatientRow[]>(KEYS.patients, []);
    const updated = patients.map(p => p.id === id ? { ...p, waiting_status } : p);
    writeStore(KEYS.patients, updated);
    return ok(updated.find(p => p.id === id)!);
  },
};

// ─── Booking API ──────────────────────────────────────────────────────────────

export const bookingApi = {
  submit: (payload: BookingPayload): Promise<{ message: string; booking: { id: string; card_number: string } }> => {
    // Create a patient row for this booking
    const patients = readStore<NursePatientRow[]>(KEYS.patients, []);
    const cardNumber = nextCardNumber();
    const id = uuid();
    const row: NursePatientRow = {
      id,
      card_number:       cardNumber,
      full_name:         payload.full_name,
      age:               0,
      gender:            "—",
      phone:             payload.phone,
      email:             payload.email ?? null,
      telegram_id:       null,
      address:           null,
      emergency_contact: null,
      visit_date:        payload.preferred_date,
      card_fee:          200,
      payment_status:    "Unpaid",
      waiting_status:    "Pending",
      registered_at:     new Date().toISOString(),
      service_type:      payload.service_type,
    };
    writeStore(KEYS.patients, [row, ...patients]);

    // Also add to the queue
    const queue = readStore<QueuePatient[]>(KEYS.queue, []);
    const waitingCount = queue.filter(q => q.status === "waiting").length;
    const qEntry: QueuePatient = {
      id:               uuid(),
      queue_number:     nextQueueNumber(),
      patient_name:     payload.full_name,
      treatment:        payload.service_type,
      status:           "waiting",
      started_at:       null,
      completed_at:     null,
      est_wait_seconds: waitingCount * 8 * 60,
      created_at:       new Date().toISOString(),
    };
    writeStore(KEYS.queue, [qEntry, ...queue]);

    return ok({ message: "Booking confirmed (demo)", booking: { id, card_number: cardNumber } });
  },
};

// ─── Expense API ──────────────────────────────────────────────────────────────

export const expenseApi = {
  getAll: (): Promise<ExpenseRow[]> => {
    return ok(readStore<ExpenseRow[]>(KEYS.expenses, []));
  },

  add: (payload: Omit<ExpenseRow, "id">): Promise<ExpenseRow> => {
    const expenses = readStore<ExpenseRow[]>(KEYS.expenses, []);
    const row: ExpenseRow = { ...payload, id: uuid() };
    writeStore(KEYS.expenses, [row, ...expenses]);
    return ok(row);
  },

  remove: (id: string): Promise<{ message: string }> => {
    const expenses = readStore<ExpenseRow[]>(KEYS.expenses, []);
    writeStore(KEYS.expenses, expenses.filter(e => e.id !== id));
    return ok({ message: "Deleted (demo)" });
  },
};

// ─── Service API ──────────────────────────────────────────────────────────────

export const serviceApi = {
  getAll: (): Promise<ServiceRow[]> => {
    return ok(readStore<ServiceRow[]>(KEYS.services, []));
  },

  add: (payload: Omit<ServiceRow, "id">): Promise<ServiceRow> => {
    const services = readStore<ServiceRow[]>(KEYS.services, []);
    const row: ServiceRow = { ...payload, id: uuid() };
    writeStore(KEYS.services, [...services, row]);
    return ok(row);
  },

  update: (id: string, payload: Partial<Omit<ServiceRow, "id">>): Promise<ServiceRow> => {
    const services = readStore<ServiceRow[]>(KEYS.services, []);
    const updated = services.map(s => s.id === id ? { ...s, ...payload } : s);
    writeStore(KEYS.services, updated);
    return ok(updated.find(s => s.id === id)!);
  },

  remove: (id: string): Promise<{ message: string }> => {
    const services = readStore<ServiceRow[]>(KEYS.services, []);
    writeStore(KEYS.services, services.filter(s => s.id !== id));
    return ok({ message: "Deleted (demo)" });
  },
};

// ─── Staff API ────────────────────────────────────────────────────────────────

export const staffApi = {
  getAll: (): Promise<StaffUser[]> => {
    return ok(readStore<StaffUser[]>(KEYS.staff, []));
  },

  remove: (id: string): Promise<{ message: string }> => {
    const staff = readStore<StaffUser[]>(KEYS.staff, []);
    writeStore(KEYS.staff, staff.filter(u => u.id !== id));
    return ok({ message: "Deleted (demo)" });
  },

  resetPassword: (_id: string, _new_password: string): Promise<{ message: string; user: StaffUser }> => {
    // In demo mode passwords aren't real — just return success
    const staff = readStore<StaffUser[]>(KEYS.staff, []);
    const user = staff.find(u => u.id === _id) ?? staff[0];
    return ok({ message: "Password reset (demo)", user });
  },
};
