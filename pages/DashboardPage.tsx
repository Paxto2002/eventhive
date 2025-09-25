import React, { useState, useEffect, useCallback } from 'react';
import {
  getEventsByOrganizer,
  getTicketsForEvent,
  createEvent,
  getUserById,
  supabase,
} from '../services/supabaseService';
import { useSession } from '../hooks/useAuth';
import { type Event, type Ticket, type User, type TicketStatus } from '../types';
import Spinner from '../components/Spinner';
import { type RealtimeChannel } from '@supabase/supabase-js';

interface Attendee extends User {
  ticketId: string;
  ticketStatus: TicketStatus;
}

const DashboardPage: React.FC = () => {
  const { session } = useSession();
  const user = session.data?.user;
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);

  const fetchOrganizerEvents = useCallback(async () => {
    if (user) {
      const organizerEvents = await getEventsByOrganizer(user.id);
      setEvents(organizerEvents);
    }
  }, [user]);

  useEffect(() => {
    setLoading(true);
    fetchOrganizerEvents().finally(() => setLoading(false));
  }, [fetchOrganizerEvents]);

  // Real-time subscription for attendees
  useEffect(() => {
    if (!selectedEvent) return;

    let channel: RealtimeChannel;

    const fetchAttendees = async () => {
      const tickets = await getTicketsForEvent(selectedEvent.id);
      const attendeeData = await Promise.all(
        tickets.map(async (ticket: Ticket) => {
          const attendeeUser = await getUserById(ticket.userId);
          return attendeeUser
            ? {
              ...attendeeUser,
              ticketId: ticket.id,
              ticketStatus: ticket.status,
            }
            : null;
        })
      );
      setAttendees(attendeeData.filter((a): a is Attendee => a !== null));
    };

    fetchAttendees(); // initial fetch

    // Set up real-time subscription
    channel = supabase
      .channel(`attendees-for-${selectedEvent.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'tickets',
          filter: `eventId=eq.${selectedEvent.id}`,
        },
        () => {
          fetchAttendees(); // Refetch all attendees on new booking
        }
      )
      .subscribe();

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [selectedEvent]);

  const handleEventSelect = (event: Event) => {
    setSelectedEvent(event);
  };

  const handleCreateEvent = async (eventData: Omit<Event, 'id' | 'createdBy'>) => {
    if (!user) return;
    await createEvent({ ...eventData, createdBy: user.id });
    await fetchOrganizerEvents();
    setIsCreatingEvent(false);
  };

  if (loading) return <Spinner size="lg" />;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Sidebar: Events list */}
      <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Your Events</h2>
          <button
            onClick={() => {
              setIsCreatingEvent(true);
              setSelectedEvent(null);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700"
          >
            +
          </button>
        </div>
        <ul className="space-y-3">
          {events.map((event) => (
            <li key={event.id}>
              <button
                onClick={() => {
                  handleEventSelect(event);
                  setIsCreatingEvent(false);
                }}
                className={`w-full text-left p-4 rounded-lg transition-colors ${selectedEvent?.id === event.id
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-100 hover:bg-blue-100'
                  }`}
              >
                <p className="font-semibold">{event.title}</p>
                <p className="text-sm">{new Date(event.date).toLocaleDateString()}</p>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Main content: Event details or form */}
      <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-xl">
        {isCreatingEvent ? (
          <EventForm
            onSubmit={handleCreateEvent}
            onCancel={() => setIsCreatingEvent(false)}
          />
        ) : selectedEvent ? (
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-1">
              {selectedEvent.title}
            </h3>
            <p className="text-gray-500 mb-4">
              Total Seats: {selectedEvent.seats} | Booked: {attendees.length}
            </p>
            <div className="h-4 w-full bg-gray-200 rounded-full mb-6">
              <div
                style={{
                  width: `${(attendees.length / selectedEvent.seats) * 100}%`,
                }}
                className="h-4 bg-green-500 rounded-full transition-all duration-500"
              ></div>
            </div>
            <h4 className="text-xl font-semibold text-gray-700 mb-4">Attendees</h4>
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ticket Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {attendees.map((attendee) => (
                    <tr key={attendee.ticketId}>
                      <td className="py-4 px-4 whitespace-nowrap">
                        {attendee.name}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        {attendee.email}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${attendee.ticketStatus === 'used'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-green-100 text-green-800'
                            }`}
                        >
                          {attendee.ticketStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {attendees.length === 0 && (
                <p className="text-center text-gray-500 py-8">
                  No attendees have booked yet.
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <svg
              className="w-16 h-16 text-gray-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
              ></path>
            </svg>
            <p className="mt-4 text-lg text-gray-500">
              Select an event to see details or create a new one.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

interface EventFormProps {
  onSubmit: (eventData: Omit<Event, 'id' | 'createdBy'>) => void;
  onCancel: () => void;
}

const EventForm: React.FC<EventFormProps> = ({ onSubmit, onCancel }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [seats, setSeats] = useState(100);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ title, description, date, seats });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-2xl font-bold text-gray-800">Create New Event</h3>
      <div>
        <label className="block text-sm font-medium text-gray-700">Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          rows={4}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Date and Time
        </label>
        <input
          type="datetime-local"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Available Seats
        </label>
        <input
          type="number"
          value={seats}
          onChange={(e) => setSeats(parseInt(e.target.value, 10))}
          required
          min="1"
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700"
        >
          Create Event
        </button>
      </div>
    </form>
  );
};

export default DashboardPage;
