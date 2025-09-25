
export type UserRole = 'user' | 'organizer';

export enum TicketStatus {
  VALID = 'valid',
  USED = 'used',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string; // ISO string for simplicity
  seats: number;
  createdBy: string; // User ID
}

export interface Ticket {
  id: string;
  eventId: string;
  userId: string;
  qrCode: string; // The data for the QR code, not the image itself
  status: TicketStatus;
}
