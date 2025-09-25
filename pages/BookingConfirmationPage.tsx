import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getTicketById, getEventById } from '../services/supabaseService';
import { type Ticket, type Event } from '../types';
import QRCodeGenerator from '../components/QRCodeGenerator';
import Spinner from '../components/Spinner';

const BookingConfirmationPage: React.FC = () => {
  const { ticketId } = useParams<{ ticketId: string }>();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTicketInfo = async () => {
      if (!ticketId) return;
      try {
        setLoading(true);
        const ticketData = await getTicketById(ticketId);
        if (ticketData) {
          setTicket(ticketData);
          const eventData = await getEventById(ticketData.eventId);
          setEvent(eventData);
        }
      } catch (error) {
        console.error("Failed to fetch ticket info:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTicketInfo();
  }, [ticketId]);
  
  const handleDownload = () => {
    const canvas = document.querySelector('#qr-code-container canvas') as HTMLCanvasElement;
    if (canvas) {
      const pngUrl = canvas
        .toDataURL("image/png")
        .replace("image/png", "image/octet-stream");
      const downloadLink = document.createElement("a");
      downloadLink.href = pngUrl;
      downloadLink.download = `EventHive-Ticket-${ticket?.id}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }
  };


  if (loading) {
    return <div className="text-center py-10"><Spinner size="lg" /></div>;
  }

  if (!ticket || !event) {
    return <div className="text-center py-10 text-xl text-red-500">Ticket information not found.</div>;
  }

  return (
    <div className="max-w-2xl mx-auto text-center p-8 bg-white rounded-2xl shadow-xl">
      <svg className="w-16 h-16 mx-auto text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
      <h1 className="mt-4 text-3xl font-extrabold text-gray-900">Booking Confirmed!</h1>
      <p className="mt-2 text-lg text-gray-600">You're all set for <span className="font-semibold text-blue-600">{event.title}</span>.</p>
      
      <div className="mt-8 flex flex-col items-center">
        <h2 className="text-xl font-semibold text-gray-800">Your Ticket QR Code</h2>
        <p className="mt-1 mb-4 text-sm text-gray-500">Present this at the event entrance.</p>
        <div id="qr-code-container">
           <QRCodeGenerator value={ticket.qrCode} size={200} />
        </div>
        <button 
          onClick={handleDownload}
          className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-transform transform hover:scale-105 flex items-center space-x-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
          <span>Download Ticket</span>
        </button>
      </div>

      <div className="mt-8 p-6 bg-gray-50 rounded-lg border border-gray-200">
        <h3 className="font-bold text-gray-800">Event Details</h3>
        <p className="text-gray-600 mt-2">{event.title}</p>
        <p className="text-gray-600">{new Date(event.date).toLocaleString()}</p>
        <p className="text-gray-600 mt-4 text-sm">Ticket ID: {ticket.id}</p>
      </div>
    </div>
  );
};

export default BookingConfirmationPage;