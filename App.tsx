
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SessionProvider, useSession } from './hooks/useAuth';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import EventDetailPage from './pages/EventDetailPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import DashboardPage from './pages/DashboardPage';
import ScanPage from './pages/ScanPage';
import AuthPage from './pages/AuthPage';
import { type UserRole } from './types';

const App: React.FC = () => {
  return (
    <SessionProvider>
      <HashRouter>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <Header />
          <main className="flex-grow container mx-auto p-4 md:p-8">
            <Routes>
              <Route path="/login" element={<AuthPage />} />
              <Route path="/" element={<HomePage />} />
              <Route path="/events/:id" element={<EventDetailPage />} />
              
              <Route 
                path="/confirmation/:ticketId" 
                element={
                  <ProtectedRoute roles={['user', 'organizer']}>
                    <BookingConfirmationPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute roles={['organizer']}>
                    <DashboardPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/scan" 
                element={
                  <ProtectedRoute roles={['organizer']}>
                    <ScanPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </main>
          <footer className="text-center p-4 bg-white border-t text-gray-600">
            © 2024 EventHive. All rights reserved.
          </footer>
        </div>
      </HashRouter>
    </SessionProvider>
  );
};

interface ProtectedRouteProps {
  children: React.ReactElement;
  roles: UserRole[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, roles }) => {
  const { session } = useSession();
  
  if (session.status === 'loading') {
    return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500"></div></div>;
  }

  if (session.status === 'unauthenticated' || !session.data?.user || !roles.includes(session.data.user.role)) {
    return <Navigate to="/login" replace />;
  }

  return children;
};


export default App;
