import React from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';

const Navbar: React.FC = () => {
  const { isSubscribed, logout } = useUser();

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center cursor-pointer">
            <Link to="/" className="flex items-center">
                <div className="h-8 w-8 bg-brand-900 rounded text-white flex items-center justify-center mr-2">
                <i className="fa-solid fa-graduation-cap"></i>
                </div>
                <span className="font-bold text-xl text-brand-900 tracking-tight">Maemo A Africa Extra Lessons</span>
            </Link>
          </div>
          
          <div className="flex items-center gap-4">
            {isSubscribed ? (
              <>
                <Link to="/dashboard" className="text-slate-600 hover:text-brand-900 font-medium transition-colors">
                  Dashboard
                </Link>
                <button 
                  onClick={logout}
                  className="text-sm text-red-600 font-medium hover:text-red-700 transition-colors"
                >
                  Sign Out
                </button>
                <div className="h-8 w-8 rounded-full bg-brand-accent text-white flex items-center justify-center shadow-lg">
                  <i className="fa-solid fa-user"></i>
                </div>
              </>
            ) : (
              <button 
                onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-brand-900 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-brand-800 transition-colors shadow-md"
              >
                Get Started
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;