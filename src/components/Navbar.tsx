import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { ArrowLeft, Settings, User } from 'lucide-react';
import { RegisterPlayerModal } from './RegisterPlayerModal';

export const Navbar: React.FC = () => {
  const { currentView, setCurrentView, isBackendConnected } = useTournament();
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  if (currentView === 'teams') {
    return (
      <>
        <header className="sticky top-0 z-50 bg-[#ffffff] border-b border-gray-100 px-4 h-16 flex items-center justify-between shadow-sm">
          <button
            onClick={() => setCurrentView('home')}
            className="w-10 h-10 rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-100 transition-colors"
            title="Volver"
          >
            <ArrowLeft className="w-6 h-6 stroke-[2.5]" />
          </button>

          <div className="text-center">
            <h1 className="font-brand-italic text-2xl font-black text-brand-green tracking-wide leading-none">
              NUEVA FECHA
            </h1>
            {isBackendConnected && (
              <span className="text-[10px] font-bold text-emerald-600 flex items-center justify-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Cloud Supabase
              </span>
            )}
          </div>

          <button
            onClick={() => setShowRegisterModal(true)}
            className="w-10 h-10 rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-100 transition-colors"
            title="Crear Jugador"
          >
            <Settings className="w-6 h-6 stroke-[2]" />
          </button>
        </header>

        {showRegisterModal && (
          <RegisterPlayerModal onClose={() => setShowRegisterModal(false)} />
        )}
      </>
    );
  }

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#ffffff] border-b border-gray-100 px-5 h-16 flex items-center justify-between shadow-sm">
        <button 
          onClick={() => setCurrentView('home')}
          className="flex items-center gap-1 text-brand-green hover:opacity-80 transition-opacity"
          title="Inicio"
        >
          <svg className="w-7 h-7 fill-brand-green" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" stroke="#0d5c2f" strokeWidth="2" fill="none" />
            <polygon points="12,5 15.5,9.5 13.5,14 10.5,14 8.5,9.5" fill="#0d5c2f" />
            <line x1="12" y1="2" x2="12" y2="5" stroke="#0d5c2f" strokeWidth="1.5" />
            <line x1="2.5" y1="8" x2="8.5" y2="9.5" stroke="#0d5c2f" strokeWidth="1.5" />
            <line x1="21.5" y1="8" x2="15.5" y2="9.5" stroke="#0d5c2f" strokeWidth="1.5" />
            <line x1="6" y1="20" x2="10.5" y2="14" stroke="#0d5c2f" strokeWidth="1.5" />
            <line x1="18" y1="20" x2="13.5" y2="14" stroke="#0d5c2f" strokeWidth="1.5" />
          </svg>
        </button>

        <div className="flex flex-col items-center">
          <button 
            onClick={() => setCurrentView('home')}
            className="font-brand-italic text-[2.1rem] font-black text-brand-green tracking-wider hover:scale-105 transition-transform leading-none"
          >
            TRIANGULAR
          </button>
          {isBackendConnected && (
            <span className="text-[9px] font-bold text-emerald-600 flex items-center gap-1 uppercase tracking-widest mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Conectado a Supabase
            </span>
          )}
        </div>

        <button 
          onClick={() => setShowRegisterModal(true)}
          className="w-9 h-9 rounded-full border-2 border-brand-green flex items-center justify-center text-brand-green hover:bg-brand-softGreen transition-colors"
          title="Registrar / Crear mi Jugador"
        >
          <User className="w-5 h-5 stroke-[2.5]" />
        </button>
      </header>

      {showRegisterModal && (
        <RegisterPlayerModal onClose={() => setShowRegisterModal(false)} />
      )}
    </>
  );
};
