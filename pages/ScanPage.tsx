import React, { useState } from 'react';
import QRScanner from '../components/QRScanner';
import { validateTicket, getTicketById, getEventById, getUserById } from '../services/supabaseService';
import { type Ticket, type Event, type User, TicketStatus } from '../types';

type ValidationResult = 'valid' | 'used' | 'invalid' | 'error';

interface ResultDetails {
    ticket?: Ticket;
    event?: Event;
    user?: User;
}

const ScanPage: React.FC = () => {
    const [scanResult, setScanResult] = useState<ValidationResult | null>(null);
    const [resultDetails, setResultDetails] = useState<ResultDetails | null>(null);
    const [isScanning, setIsScanning] = useState(true);
    const [message, setMessage] = useState('Point camera at a ticket QR code.');

    const handleScanSuccess = async (decodedText: string) => {
        setIsScanning(false);
        try {
            const validationStatus = await validateTicket(decodedText);
            setScanResult(validationStatus);
            if (validationStatus !== 'invalid') {
                const ticket = await getTicketById(decodedText);
                if (ticket) {
                    const [event, user] = await Promise.all([
                        getEventById(ticket.eventId),
                        getUserById(ticket.userId)
                    ]);
                    setResultDetails({ ticket, event: event || undefined, user: user || undefined });
                }
            } else {
                 setResultDetails(null);
            }
        } catch (error) {
            setScanResult('error');
            setMessage(`An error occurred: ${(error as Error).message}`);
        }
    };
    
    const handleScanFailure = (error: string) => {
        // console.error(`QR Scan Error: ${error}`);
        // Optionally update UI for persistent errors
    };

    const resetScanner = () => {
        setScanResult(null);
        setResultDetails(null);
        setIsScanning(true);
        setMessage('Point camera at a ticket QR code.');
    };

    const ResultDisplay = () => {
        if (!scanResult) return null;

        const baseClasses = "p-8 rounded-2xl shadow-xl text-center flex flex-col items-center max-w-lg mx-auto";
        let config = {
            bgColor: "bg-gray-100",
            icon: "❓",
            title: "Unknown Result",
            details: "Something went wrong."
        };

        switch(scanResult) {
            case 'valid':
                config = {
                    bgColor: "bg-green-100",
                    icon: "✅",
                    title: "Ticket Valid!",
                    details: `${resultDetails?.user?.name || 'User'} is checked in for ${resultDetails?.event?.title || 'the event'}.`
                };
                break;
            case 'used':
                config = {
                    bgColor: "bg-yellow-100",
                    icon: "⚠️",
                    title: "Ticket Already Used",
                    details: `This ticket for ${resultDetails?.event?.title || 'the event'} has already been scanned.`
                };
                break;
            case 'invalid':
                config = {
                    bgColor: "bg-red-100",
                    icon: "❌",
                    title: "Invalid Ticket",
                    details: "This QR code does not correspond to a valid ticket."
                };
                break;
             case 'error':
                config = {
                    bgColor: "bg-red-100",
                    icon: "❌",
                    title: "System Error",
                    details: message
                };
                break;
        }

        return (
            <div className={`${baseClasses} ${config.bgColor}`}>
                <div className="text-6xl mb-4">{config.icon}</div>
                <h2 className="text-3xl font-bold">{config.title}</h2>
                <p className="mt-2 text-lg">{config.details}</p>
                <button 
                    onClick={resetScanner} 
                    className="mt-8 bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors"
                >
                    Scan Next Ticket
                </button>
            </div>
        )
    };

    return (
        <div className="container mx-auto">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-extrabold text-gray-900">Ticket Scanner</h1>
                {!isScanning || <p className="mt-2 text-lg text-gray-600">{message}</p>}
            </div>

            {isScanning ? (
                 <div className="max-w-md mx-auto bg-white p-4 rounded-xl shadow-lg">
                    <QRScanner onScanSuccess={handleScanSuccess} onScanFailure={handleScanFailure} />
                 </div>
            ) : (
                <ResultDisplay />
            )}
        </div>
    );
};

export default ScanPage;