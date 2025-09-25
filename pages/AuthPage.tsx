import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../hooks/useAuth';
import { type UserRole } from '../types';

type AuthMode = 'signIn' | 'signUp';

const AuthPage: React.FC = () => {
  const { signIn, session } = useSession();
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>('signIn');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); // For UI purposes only
  const [isOrganizer, setIsOrganizer] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const userDetails = {
      name: mode === 'signUp' ? name : (email.split('@')[0] || 'User'),
      email,
      role: (isOrganizer ? 'organizer' : 'user') as UserRole,
      isSignUp: mode === 'signUp',
    };
    
    signIn(userDetails);

    navigate(isOrganizer ? '/dashboard' : '/');
  };

  const toggleMode = () => {
    setMode(prevMode => (prevMode === 'signIn' ? 'signUp' : 'signIn'));
  };

  const isLoading = session.status === 'loading';

  return (
    <div className="flex items-center justify-center mt-10">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-2xl shadow-xl">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900">
            {mode === 'signIn' ? 'Sign In to Your Account' : 'Create a New Account'}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            to continue to <span className="font-semibold text-blue-600">EventHive</span>
          </p>
        </div>
        
        <form className="space-y-6" onSubmit={handleSubmit}>
          {mode === 'signUp' && (
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Full Name
              </label>
              <div className="mt-1">
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email address
            </label>
            <div className="mt-1">
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password"  className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <div className="mt-1">
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>
          </div>

          <div className="flex items-center">
             <input
              id="is-organizer"
              name="is-organizer"
              type="checkbox"
              checked={isOrganizer}
              onChange={(e) => setIsOrganizer(e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="is-organizer" className="ml-2 block text-sm text-gray-900">
              Sign in / Sign up as an Organizer
            </label>
          </div>


          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 transition-colors"
            >
              {isLoading ? 'Processing...' : (mode === 'signIn' ? 'Sign In' : 'Create Account')}
            </button>
          </div>
        </form>

        <div className="text-sm text-center">
          <button onClick={toggleMode} className="font-medium text-blue-600 hover:text-blue-500">
            {mode === 'signIn' ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;