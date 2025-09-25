import { createClient } from '@supabase/supabase-js';
import { type Event, type Ticket, type User, TicketStatus } from '../types';

// In a simple browser environment without a build process, process.env is not available.
// The Supabase credentials are hardcoded here as provided.
const supabaseUrl = 'https://cncqizmsvxacbsjtjehc.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNuY3Fpem1zdnhhY2JzanRqZWhjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI0MTc5OTUsImV4cCI6MjA2Nzk5Mzk5NX0.1Ms0FdRPVkcqrCBTRjSWWtQvjJbdrXlrAmjc97izEqA';


if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase URL and Anon Key must be provided.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// --- USER API ---
export const getUserById = async (id: string): Promise<User | null> => {
    const { data, error } = await supabase.from('users').select('*').eq('id', id).single();
    if (error) {
        console.error('Error fetching user:', error.message);
        return null;
    }
    return data;
};

export const getUserByEmail = async (email: string): Promise<User | null> => {
    const { data, error } = await supabase.from('users').select('*').eq('email', email).single();
    if (error && error.code !== 'PGRST116') { // PGRST116 = 'Exact one row not found'
        console.error('Error fetching user by email:', error.message);
        return null;
    }
    return data;
}

export const createUser = async (userData: Omit<User, 'id' | 'image'>): Promise<User> => {
    // Let Supabase/Postgres generate the UUID for the 'id'
    const { data, error } = await supabase.from('users').insert([userData]).select().single();
    if (error) {
        console.error('Error creating user:', error.message);
        throw new Error('Could not create user.');
    }
    return data;
}


// --- EVENT API ---
export const getEvents = async (): Promise<Event[]> => {
    const { data, error } = await supabase.from('events').select('*').order('date', { ascending: true });
    if (error) {
        console.error('Error fetching events:', error.message);
        return [];
    }
    return data;
};

export const getEventById = async (id: string): Promise<Event | null> => {
    const { data, error } = await supabase.from('events').select('*').eq('id', id).single();
    if (error) {
        console.error('Error fetching event:', error.message);
        return null;
    }
    return data;
};

export const getEventsByOrganizer = async (organizerId: string): Promise<Event[]> => {
    const { data, error } = await supabase.from('events').select('*').eq('createdBy', organizerId).order('date', { ascending: false });
    if (error) {
        console.error('Error fetching organizer events:', error.message);
        return [];
    }
    return data;
};

export const createEvent = async (eventData: Omit<Event, 'id'>): Promise<Event> => {
    // Let Supabase/Postgres generate the UUID for the 'id'
    const { data, error } = await supabase.from('events').insert([eventData]).select().single();
    if (error) {
        console.error('Error creating event:', error.message);
        throw new Error('Could not create event.');
    }
    return data;
};

// --- TICKET API ---
export const getTickets = async (): Promise<Ticket[]> => {
    const { data, error } = await supabase.from('tickets').select('*');
    if (error) {
        console.error('Error fetching tickets:', error.message);
        return [];
    }
    return data;
}

export const getTicketById = async (id: string): Promise<Ticket | null> => {
    const { data, error } = await supabase.from('tickets').select('*').eq('id', id).single();
    if (error) {
        console.error('Error fetching ticket:', error.message);
        return null;
    }
    return data;
};

export const getTicketsForEvent = async (eventId: string): Promise<Ticket[]> => {
    const { data, error } = await supabase.from('tickets').select('*').eq('eventId', eventId);
    if (error) {
        console.error('Error fetching tickets for event:', error.message);
        return [];
    }
    return data;
};

export const bookTicket = async (eventId: string, userId: string): Promise<Ticket> => {
    // This logic should ideally be a Postgres function for atomicity
    const event = await getEventById(eventId);
    if (!event) {
        throw new Error("Event not found.");
    }

    const { count: bookedCount } = await supabase.from('tickets').select('*', { count: 'exact', head: true }).eq('eventId', eventId);
    
    if (bookedCount === null || bookedCount >= event.seats) {
        throw new Error("Sorry, this event is sold out.");
    }
    
    const { data: existingTicket } = await supabase.from('tickets').select('id').eq('eventId', eventId).eq('userId', userId).maybeSingle();
    if (existingTicket) {
        throw new Error("You have already booked a ticket for this event.");
    }

    // Step 1: Insert the ticket, letting the DB generate the ID.
    const { data: newTicket, error: insertError } = await supabase
        .from('tickets')
        .insert({ eventId, userId, status: TicketStatus.VALID, qrCode: 'pending' })
        .select()
        .single();
    
    if (insertError) {
        console.error("Error booking ticket (insert):", insertError.message);
        throw new Error("Could not book ticket.");
    }

    // Step 2: Update the new ticket's qrCode to be its own ID.
    const { data: updatedTicket, error: updateError } = await supabase
        .from('tickets')
        .update({ qrCode: newTicket.id })
        .eq('id', newTicket.id)
        .select()
        .single();
    
    if (updateError) {
        console.error("Error updating ticket QR code:", updateError.message);
        // Attempt to clean up the pending ticket. Not critical if this fails.
        await supabase.from('tickets').delete().eq('id', newTicket.id);
        throw new Error("Failed to finalize ticket booking.");
    }

    return updatedTicket;
};

export const validateTicket = async (ticketId: string): Promise<'valid' | 'used' | 'invalid'> => {
    const ticket = await getTicketById(ticketId);
    if (!ticket) {
        return 'invalid';
    }
    if (ticket.status === TicketStatus.USED) {
        return 'used';
    }
    
    const { error } = await supabase.from('tickets').update({ status: TicketStatus.USED }).eq('id', ticketId);
    if (error) {
        console.error("Error updating ticket status:", error.message);
        throw new Error("Failed to validate ticket.");
    }
    
    return 'valid';
};