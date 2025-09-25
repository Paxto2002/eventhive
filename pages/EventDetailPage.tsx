import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getEventById, bookTicket, getTicketsForEvent } from '../services/supabaseService';
import { useSession } from '../hooks/useAuth';
import { type Event } from '../types';
import Spinner from '../components/Spinner';

const EventDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { session } = useSession();
  const user = session.data?.user;
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [ticketsRemaining, setTicketsRemaining] = useState(0);

  useEffect(() => {
    const fetchEvent = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const eventData = await getEventById(id);
        setEvent(eventData);
        if(eventData){
            const tickets = await getTicketsForEvent(id);
            setTicketsRemaining(eventData.seats - tickets.length);
        }
      } catch (error) {
        console.error("Failed to fetch event details:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleBookTicket = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!event) return;
    setBooking(true);
    try {
      const newTicket = await bookTicket(event.id, user.id);
      navigate(`/confirmation/${newTicket.id}`);
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return <div className="text-center py-10"><Spinner size="lg" /></div>;
  }

  if (!event) {
    return <div className="text-center py-10 text-xl text-red-500">Event not found.</div>;
  }
  
  const eventDate = new Date(event.date);

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
      <div className="md:flex">
        <div className="md:flex-shrink-0">
          <img className="h-64 w-full object-cover md:w-64" src={`https://picsum.photos/seed/${event.id}/400/300`} alt={event.title} />
        </div>
        <div className="p-8 flex-grow">
          <div className="uppercase tracking-wide text-sm text-blue-500 font-semibold">{eventDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
          <h1 className="mt-2 text-3xl leading-9 font-extrabold text-gray-900">{event.title}</h1>
          <p className="mt-4 text-lg text-gray-600">{event.description}</p>
          <div className="mt-6">
            <div className="flex items-center text-gray-700">
                <svg className="w-6 h-6 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                <span>{eventDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
             <div className="mt-2 flex items-center text-gray-700">
                <svg className="w-6 h-6 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                <span className="font-semibold">{ticketsRemaining}</span><span className="ml-1">seats available</span>
            </div>
          </div>
          <div className="mt-8">
            <button
              onClick={handleBookTicket}
              disabled={booking || ticketsRemaining <= 0}
              className="w-full md:w-auto px-8 py-3 text-lg font-semibold rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-300"
            >
              {booking ? 'Booking...' : (ticketsRemaining > 0 ? 'Book Your Ticket' : 'Sold Out')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailPage;