import React, { useState, useEffect } from 'react';
import EventCard from '../components/EventCard';
import { getEvents, getTickets } from '../services/supabaseService';
import { type Event, type Ticket } from '../types';
import Spinner from '../components/Spinner';

const HomePage: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const [eventsData, ticketsData] = await Promise.all([getEvents(), getTickets()]);
        setEvents(eventsData);
        setTickets(ticketsData);
      } catch (error) {
        console.error("Failed to fetch events:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const getTicketsRemaining = (eventId: string) => {
    const event = events.find(e => e.id === eventId);
    if (!event) return 0;
    const bookedTickets = tickets.filter(t => t.eventId === eventId).length;
    return event.seats - bookedTickets;
  };

  if (loading) {
    return <div className="text-center py-10"><Spinner size="lg" /></div>;
  }

  return (
    <div>
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900">Upcoming Events</h1>
        <p className="mt-4 text-lg text-gray-600">Discover and book your next experience</p>
      </div>
      {events.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {events.map((event) => (
            <EventCard key={event.id} event={event} ticketsRemaining={getTicketsRemaining(event.id)} />
          ))}
        </div>
      ) : (
        <div className="text-center py-10 bg-white rounded-lg shadow-md">
            <h3 className="text-xl font-semibold text-gray-700">No Events Found</h3>
            <p className="text-gray-500 mt-2">Check back later for more exciting events!</p>
        </div>
      )}
    </div>
  );
};

export default HomePage;