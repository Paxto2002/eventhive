
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSession } from '../hooks/useAuth';

const Header: React.FC = () => {
  const { session, signOut } = useSession();
  const user = session.data?.user;
  const navigate = useNavigate();

  const handleLogout = () => {
    signOut();
    navigate('/login');
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <nav className="container mx-auto px-4 md:px-8 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-blue-800 hover:text-blue-600 transition-colors">
          EventHive
        </Link>
        <div className="flex items-center space-x-4">
          <Link to="/" className="text-gray-600 hover:text-blue-700 font-medium transition-colors">
            Events
          </Link>
          {user?.role === 'organizer' && (
            <>
              <Link to="/dashboard" className="text-gray-600 hover:text-blue-700 font-medium transition-colors">
                Dashboard
              </Link>
              <Link to="/scan" className="text-gray-600 hover:text-blue-700 font-medium transition-colors">
                Scan Ticket
              </Link>
            </>
          )}

          {session.status === 'authenticated' && user ? (
            <div className="flex items-center space-x-3">
               <span className="text-gray-700 hidden sm:block">Welcome, {user.name}!</span>
               <img src={user.image} alt={user.name} className="w-8 h-8 rounded-full" />
               <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition-transform transform hover:scale-105"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-transform transform hover:scale-105"
            >
              Sign In
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;
