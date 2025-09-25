
import React from 'react';
import { Link } from 'react-router-dom';
import { type Event } from '../types';

interface EventCardProps {
  event: Event;
  ticketsRemaining: number;
}

const EventCard: React.FC<EventCardProps> = ({ event, ticketsRemaining }) => {
  const eventDate = new Date(event.date);

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300 ease-in-out">
      <div className="relative">
        <img className="w-full h-48 object-cover" src={`https://picsum.photos/seed/${event.id}/400/200`} alt={event.title} />
        <div className="absolute top-0 right-0 bg-blue-600 text-white px-3 py-1 m-2 rounded-full text-sm font-semibold">
          {ticketsRemaining} Seats Left
        </div>
      </div>
      <div className="p-6">
        <div className="flex items-baseline text-sm text-gray-600">
          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{eventDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
        </div>
        <h3 className="mt-2 font-bold text-xl text-gray-900 leading-tight truncate">{event.title}</h3>
        <p className="mt-2 text-gray-600 text-sm h-10 overflow-hidden">{event.description.substring(0, 100)}...</p>
        <div className="mt-4">
          <Link 
            to={`/events/${event.id}`} 
            className="w-full text-center inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
