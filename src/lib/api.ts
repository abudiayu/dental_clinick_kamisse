/**
 * api.ts — Demo mode
 * All exports come from mockApi.ts (localStorage, no network calls).
 * To restore real backend calls, swap this file back and delete mockApi.ts.
 */
export {
  queueApi,
  patientApi,
  bookingApi,
  expenseApi,
  serviceApi,
  staffApi,
} from "./mockApi";

export type {
  QueuePatient,
  NursePatientRow,
  NewPatientPayload,
  BookingPayload,
  ExpenseRow,
  ServiceRow,
  StaffUser,
} from "./mockApi";
