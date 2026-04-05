import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuthStore } from './store/useAuth';
import Auth from './pages/Auth';
import Feed from './pages/Feed';
import Lists from './pages/Lists';
import Catalog from './pages/Catalog';
import Trainer from './pages/Trainer';
import { Clapperboard, Layers, BrainCircuit, Popcorn } from 'lucide-react';

function ProtectedRoute({ children }) {
  const token = useAuthStore((state) => state.token);
  if (!token) return <Navigate to="/auth" replace />;
  return children;
}

function MainLayout({ children }) {
    const location = useLocation();
    
    return (
        <div className="relative h-screen w-full bg-background overflow-hidden">
            {children}
            
            {/* Bottom Nav Bar */}
            <div className="absolute bottom-0 w-full bg-surface/95 backdrop-blur-xl border-t border-white/5 pb-6 pt-3 px-2 sm:px-6 flex justify-around items-center z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
                <Link to="/catalog" className={`flex flex-col items-center flex-1 transition-colors ${location.pathname === '/catalog' ? 'text-primary scale-110' : 'text-gray-500 hover:text-gray-300 scale-100'}`}>
                    <Popcorn size={22} className="sm:w-6 sm:h-6" />
                    <span className="text-[10px] mt-1.5 font-medium select-none hidden sm:block">Catalog</span>
                </Link>
                
                <Link to="/trainer" className={`flex flex-col items-center flex-1 transition-colors ${location.pathname === '/trainer' ? 'text-secondary scale-110' : 'text-gray-500 hover:text-gray-300 scale-100'}`}>
                    <BrainCircuit size={22} className="sm:w-6 sm:h-6" />
                    <span className="text-[10px] mt-1.5 font-medium select-none hidden sm:block">Train AI</span>
                </Link>

                <Link to="/" className={`flex flex-col items-center flex-1 transition-colors ${location.pathname === '/' ? 'text-orange-500 scale-110' : 'text-gray-500 hover:text-gray-300 scale-100'}`}>
                    <Clapperboard size={22} className="sm:w-6 sm:h-6" />
                    <span className="text-[10px] mt-1.5 font-medium select-none hidden sm:block">Discover</span>
                </Link>
                
                <Link to="/lists" className={`flex flex-col items-center flex-1 transition-colors ${location.pathname === '/lists' ? 'text-primary scale-110' : 'text-gray-500 hover:text-gray-300 scale-100'}`}>
                    <Layers size={22} className="sm:w-6 sm:h-6" />
                    <span className="text-[10px] mt-1.5 font-medium select-none hidden sm:block">My Log</span>
                </Link>
            </div>
        </div>
    );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/auth" element={<Auth />} />
        
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <MainLayout><Feed /></MainLayout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/lists" 
          element={
            <ProtectedRoute>
              <MainLayout><Lists /></MainLayout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/catalog" 
          element={
            <ProtectedRoute>
              <MainLayout><Catalog /></MainLayout>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/trainer" 
          element={
            <ProtectedRoute>
              <MainLayout><Trainer /></MainLayout>
            </ProtectedRoute>
          } 
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
