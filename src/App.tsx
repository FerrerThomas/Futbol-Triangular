import React from 'react';
import { TournamentProvider, useTournament } from './context/TournamentContext';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { TeamsView } from './components/TeamsView';
import { LiveMatchView } from './components/LiveMatchView';
import { SummaryView } from './components/SummaryView';
import { BottomNav } from './components/BottomNav';

const MainContent: React.FC = () => {
  const { currentView } = useTournament();

  return (
    <div className="min-h-screen bg-[#121513] py-0 sm:py-6 flex items-center justify-center font-sans antialiased">
      {/* Mobile Shell Frame */}
      <div className="w-full sm:max-w-[440px] min-h-screen sm:min-h-[860px] bg-surface-app flex flex-col sm:rounded-[36px] overflow-hidden sm:shadow-[0_0_50px_rgba(0,0,0,0.6)] sm:border-4 sm:border-gray-800 relative">
        {/* Navbar */}
        <Navbar />

        {/* Scrollable View Area */}
        <main className="flex-1 overflow-y-auto px-4 py-4">
          {currentView === 'home' && <HomeView />}
          {currentView === 'teams' && <TeamsView />}
          {currentView === 'live' && <LiveMatchView />}
          {currentView === 'summary' && <SummaryView />}
        </main>

        {/* Bottom Navigation */}
        <BottomNav />
      </div>
    </div>
  );
};

export function App() {
  return (
    <TournamentProvider>
      <MainContent />
    </TournamentProvider>
  );
}

export default App;
