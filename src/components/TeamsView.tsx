import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import type { TeamId, Jugador } from '../types';
import { X, Plus, Shuffle, Trash2, ArrowRight } from 'lucide-react';
import { PlayerSelectModal } from './PlayerSelectModal';

export const TeamsView: React.FC = () => {
  const {
    players,
    lineups,
    removePlayerFromTeam,
    autoAssignTeams,
    clearTeams,
    startLiveTournament,
    availableSaturdays,
    selectedSaturday,
    setSelectedSaturday,
  } = useTournament();

  const [activeModalTeam, setActiveModalTeam] = useState<TeamId | null>(null);

  // Group lineups by team
  const getTeamPlayers = (teamId: TeamId): Jugador[] => {
    const playerIds = lineups
      .filter((l) => l.equipoId === teamId)
      .map((l) => l.jugadorId);
    return players.filter((p) => playerIds.includes(p.id));
  };

  const negroPlayers = getTeamPlayers('negro');
  const blancoPlayers = getTeamPlayers('blanco');
  const pecheraPlayers = getTeamPlayers('pechera');

  const totalAssigned = lineups.length;
  const isComplete = totalAssigned === 15;

  return (
    <div className="space-y-6 page-transition pb-6">
      {/* 1. SECCIÓN FECHA DEL TORNEO */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-gray-500 font-athletic">
            FECHA DEL TORNEO
          </h2>
          <span className="text-xs font-extrabold text-brand-green font-athletic tracking-wider">
            {selectedSaturday.toUpperCase()}
          </span>
        </div>

        {/* Date Selector Carousel */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
          {availableSaturdays.map((item) => {
            const isSelected = selectedSaturday === item.fullDate;
            return (
              <button
                key={item.fullDate}
                onClick={() => setSelectedSaturday(item.fullDate)}
                className={`flex-1 min-w-[62px] py-2.5 px-2 rounded-2xl flex flex-col items-center justify-center transition-all ${
                  isSelected
                    ? 'bg-[#e4efe7] border-2 border-brand-green shadow-sm ring-2 ring-brand-green/20'
                    : 'bg-white border border-gray-200/90 text-gray-400 hover:border-gray-300'
                }`}
              >
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider ${
                    isSelected ? 'text-brand-green' : 'text-gray-400'
                  }`}
                >
                  {item.day}
                </span>
                <span
                  className={`font-athletic-header text-2xl font-black leading-tight ${
                    isSelected ? 'text-brand-green' : 'text-gray-700'
                  }`}
                >
                  {item.date}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. SECCIÓN ARMADO DE EQUIPOS */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-black uppercase tracking-wider text-gray-500 font-athletic">
            ARMADO DE EQUIPOS
          </h2>
          <div className="flex items-center gap-1 text-xs font-black text-gray-700 font-athletic">
            <span>👥</span>
            <span className={totalAssigned === 15 ? 'text-brand-green font-bold' : 'text-gray-700'}>
              {totalAssigned}/15
            </span>
          </div>
        </div>

        {/* TEAM NEGRO */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-card border border-gray-200">
          {/* Header */}
          <div className="bg-[#14171a] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-5 bg-white/40 rounded-full inline-block" />
              <h3 className="font-athletic-header text-xl font-black tracking-wide">
                TEAM NEGRO
              </h3>
            </div>
            <span className="text-xs font-bold text-gray-300 font-athletic tracking-wider">
              {negroPlayers.length}/5
            </span>
          </div>

          {/* Body */}
          <div className="p-4 space-y-3">
            <p className="text-xs italic text-gray-400">Selecciona 5 jugadores.</p>

            <div className="flex flex-wrap gap-2">
              {/* Asigned Players */}
              {negroPlayers.map((player) => (
                <div
                  key={player.id}
                  className="flex items-center gap-2 bg-[#14171a] text-white pl-2 pr-1.5 py-1.5 rounded-xl text-xs font-bold shadow-sm"
                >
                  <span>{player.nombre}</span>
                  <button
                    onClick={() => removePlayerFromTeam(player.id)}
                    className="w-5 h-5 rounded-full bg-white/20 hover:bg-red-500 flex items-center justify-center transition-colors"
                  >
                    <X className="w-3 h-3 stroke-[3]" />
                  </button>
                </div>
              ))}

              {/* Slot Add Buttons */}
              {Array.from({ length: Math.max(0, 5 - negroPlayers.length) }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveModalTeam('negro')}
                  className="flex items-center gap-1 border-2 border-dashed border-gray-300 hover:border-gray-700 text-gray-500 hover:text-gray-900 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors bg-gray-50/50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{idx === 0 && negroPlayers.length === 0 ? '+ Jugador' : '+'}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* TEAM BLANCO */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-card border border-gray-200">
          {/* Header */}
          <div className="bg-[#f8fafc] border-b border-gray-200 text-gray-900 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-5 bg-gray-300 rounded-full inline-block" />
              <h3 className="font-athletic-header text-xl font-black tracking-wide">
                TEAM BLANCO
              </h3>
            </div>
            <span className="text-xs font-bold text-gray-500 font-athletic tracking-wider">
              {blancoPlayers.length}/5
            </span>
          </div>

          {/* Body */}
          <div className="p-4 space-y-3">
            <p className="text-xs italic text-gray-400">Selecciona 5 jugadores.</p>

            <div className="flex flex-wrap gap-2">
              {/* Asigned Players */}
              {blancoPlayers.map((player) => (
                <div
                  key={player.id}
                  className="flex items-center gap-2 bg-gray-100 border border-gray-300 text-gray-900 pl-2 pr-1.5 py-1.5 rounded-xl text-xs font-bold shadow-sm"
                >
                  <span>{player.nombre}</span>
                  <button
                    onClick={() => removePlayerFromTeam(player.id)}
                    className="w-5 h-5 rounded-full bg-gray-300 hover:bg-red-500 hover:text-white flex items-center justify-center transition-colors"
                  >
                    <X className="w-3 h-3 stroke-[3]" />
                  </button>
                </div>
              ))}

              {/* Slot Add Buttons */}
              {Array.from({ length: Math.max(0, 5 - blancoPlayers.length) }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveModalTeam('blanco')}
                  className="flex items-center gap-1 border-2 border-dashed border-gray-300 hover:border-gray-700 text-gray-500 hover:text-gray-900 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors bg-gray-50/50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{idx === 0 && blancoPlayers.length === 0 ? '+ Jugador' : '+'}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* TEAM PECHERA */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-card border border-gray-200">
          {/* Header */}
          <div className="bg-[#ccff00] text-gray-950 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-5 bg-black/20 rounded-full inline-block" />
              <h3 className="font-athletic-header text-xl font-black tracking-wide">
                TEAM PECHERA
              </h3>
            </div>
            <span className="text-xs font-bold text-gray-800 font-athletic tracking-wider">
              {pecheraPlayers.length}/5
            </span>
          </div>

          {/* Body */}
          <div className="p-4 space-y-3">
            <p className="text-xs italic text-gray-400">Selecciona 5 jugadores.</p>

            <div className="flex flex-wrap gap-2">
              {/* Asigned Players */}
              {pecheraPlayers.map((player) => (
                <div
                  key={player.id}
                  className="flex items-center gap-2 bg-[#ccff00] text-gray-950 pl-2 pr-1.5 py-1.5 rounded-xl text-xs font-bold shadow-sm"
                >
                  <span>{player.nombre}</span>
                  <button
                    onClick={() => removePlayerFromTeam(player.id)}
                    className="w-5 h-5 rounded-full bg-black/20 hover:bg-red-500 hover:text-white flex items-center justify-center transition-colors"
                  >
                    <X className="w-3 h-3 stroke-[3]" />
                  </button>
                </div>
              ))}

              {/* Slot Add Buttons */}
              {Array.from({ length: Math.max(0, 5 - pecheraPlayers.length) }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveModalTeam('pechera')}
                  className="flex items-center gap-1 border-2 border-dashed border-gray-300 hover:border-gray-700 text-gray-500 hover:text-gray-900 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors bg-gray-50/50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{idx === 0 && pecheraPlayers.length === 0 ? '+ Jugador' : '+'}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Team Utilities */}
        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            onClick={autoAssignTeams}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white border border-gray-300 text-gray-700 font-bold text-xs hover:border-brand-green hover:text-brand-green transition-all shadow-sm"
          >
            <Shuffle className="w-4 h-4 text-brand-green" />
            <span>Sorteo Automático</span>
          </button>

          <button
            onClick={clearTeams}
            className="flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-white border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-300 transition-all text-xs font-bold shadow-sm"
            title="Vaciar equipos"
          >
            <Trash2 className="w-4 h-4" />
            <span>Limpiar</span>
          </button>
        </div>

        {/* Start Triangular CTA */}
        <div className="pt-2">
          <button
            onClick={startLiveTournament}
            className={`w-full py-4 px-6 rounded-2xl font-athletic-header text-2xl tracking-wider flex items-center justify-center gap-3 transition-all duration-300 shadow-float active:scale-95 ${
              isComplete
                ? 'bg-brand-green text-white hover:bg-brand-darkGreen ring-4 ring-brand-green/20'
                : 'bg-brand-green text-white hover:bg-brand-darkGreen'
            }`}
          >
            <span>COMENZAR TRIANGULAR</span>
            <ArrowRight className="w-6 h-6 stroke-[3]" />
          </button>
        </div>
      </section>

      {/* Modal de selección */}
      {activeModalTeam && (
        <PlayerSelectModal
          targetTeamId={activeModalTeam}
          onClose={() => setActiveModalTeam(null)}
        />
      )}
    </div>
  );
};
