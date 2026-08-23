import React from 'react';
import { useTournament } from '../context/TournamentContext';
import { Home, Users, PlayCircle, Trophy } from 'lucide-react';
import type { ViewType } from '../types';

export const BottomNav: React.FC = () => {
  const { currentView, setCurrentView } = useTournament();

  const tabs: { id: ViewType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Inicio', icon: Home },
    { id: 'teams', label: 'Equipos', icon: Users },
    { id: 'live', label: 'En Vivo', icon: PlayCircle },
    { id: 'summary', label: 'Resumen', icon: Trophy },
  ];

  return (
    <nav className="sticky bottom-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-100 px-3 py-2 flex justify-around items-center shadow-lg">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = currentView === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => setCurrentView(tab.id)}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all duration-200 ${
              isActive
                ? 'text-brand-green font-bold scale-105'
                : 'text-gray-400 hover:text-gray-600 font-medium'
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'stroke-brand-green stroke-[2.5]' : 'stroke-gray-400'}`} />
            <span className="text-[10px] font-athletic uppercase tracking-wider">
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
