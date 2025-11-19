import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider, useUser } from './contexts/UserContext';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import SubjectDetail from './components/SubjectDetail';
import Navbar from './components/Navbar';
import AITutor from './components/AITutor';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isSubscribed } = useUser();
  if (!isSubscribed) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};

const AppContent: React.FC = () => {
  const { isSubscribed } = useUser();
  
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={isSubscribed ? <Navigate to="/dashboard" replace /> : <LandingPage />} />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/subject/:subjectId" 
            element={
              <ProtectedRoute>
                <SubjectDetail />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </main>
      {isSubscribed && <AITutor />}
      <footer className="bg-brand-900 text-slate-400 py-8 text-center text-sm">
        <p>&copy; {new Date().getFullYear()} Maemo A Africa Extra Lessons. Empowering Minds.</p>
      </footer>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <UserProvider>
        <AppContent />
      </UserProvider>
    </HashRouter>
  );
};

export default App;