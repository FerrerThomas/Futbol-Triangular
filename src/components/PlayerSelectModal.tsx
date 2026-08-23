import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import type { TeamId } from '../types';
import { X, Search, Check, UserPlus, PlusCircle } from 'lucide-react';
import { TriangularRuleEngine } from '../services/ruleEngine';
import { RegisterPlayerModal } from './RegisterPlayerModal';

interface PlayerSelectModalProps {
  targetTeamId: TeamId;
  onClose: () => void;
}

export const PlayerSelectModal: React.FC<PlayerSelectModalProps> = ({ targetTeamId, onClose }) => {
  const { players, lineups, assignPlayerToTeam } = useTournament();
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Assigned player IDs
  const assignedMap: Record<string, TeamId> = {};
  lineups.forEach(l => {
    assignedMap[l.jugadorId] = l.equipoId;
  });

  const filteredPlayers = players.filter(p =>
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.apodo && p.apodo.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const teamName = TriangularRuleEngine.getTeamName(targetTeamId);

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center p-0 animate-fadeIn">
        <div className="bg-white w-full max-w-[480px] rounded-t-3xl p-5 max-h-[85vh] flex flex-col shadow-2xl animate-slideUp">
          {/* Handle bar */}
          <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-3" />

          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Asignar a</span>
              <h3 className="font-brand-italic text-2xl font-black text-gray-900 tracking-wide">
                {teamName.toUpperCase()}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search Bar & Create Quick Action */}
          <div className="flex items-center gap-2 my-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar jugador..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-100 pl-9 pr-3 py-2.5 rounded-xl text-xs font-medium text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-green/30"
              />
            </div>

            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-1 bg-brand-softGreen text-brand-green border border-brand-green/30 px-3 py-2.5 rounded-xl font-athletic text-xs font-bold whitespace-nowrap hover:bg-brand-green hover:text-white transition-all shadow-xs"
              title="Registrar nuevo jugador"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ Nuevo</span>
            </button>
          </div>

          {/* Player List */}
          <div className="overflow-y-auto flex-1 space-y-2 py-1">
            {filteredPlayers.map((player) => {
              const currentTeam = assignedMap[player.id];
              const isAssignedHere = currentTeam === targetTeamId;
              const isAssignedElsewhere = currentTeam && currentTeam !== targetTeamId;

              return (
                <div
                  key={player.id}
                  onClick={() => {
                    if (!isAssignedHere) {
                      assignPlayerToTeam(targetTeamId, player.id);
                      onClose();
                    }
                  }}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                    isAssignedHere
                      ? 'bg-brand-softGreen/60 border-brand-green/30'
                      : isAssignedElsewhere
                      ? 'bg-gray-50 border-gray-100 opacity-70 hover:opacity-100'
                      : 'bg-white border-gray-200 hover:border-brand-green hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {player.avatarUrl ? (
                      <img
                        src={player.avatarUrl}
                        alt={player.nombre}
                        className="w-10 h-10 rounded-full object-cover border border-gray-200"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-xs text-gray-600">
                        {player.nombre.slice(0, 2).toUpperCase()}
                      </div>
                    )}

                    <div>
                      <p className="font-bold text-gray-900 text-sm">{player.nombre}</p>
                      <div className="flex items-center gap-2">
                        {player.apodo && (
                          <span className="text-xs text-gray-500">"{player.apodo}"</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    {isAssignedHere ? (
                      <span className="flex items-center gap-1 text-xs font-bold text-brand-green bg-brand-softGreen px-2.5 py-1 rounded-lg">
                        <Check className="w-4 h-4 stroke-[3]" />
                        Asignado
                      </span>
                    ) : isAssignedElsewhere ? (
                      <span className="text-[11px] font-semibold text-gray-400">
                        En {TriangularRuleEngine.getTeamName(currentTeam)}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs font-bold text-gray-700 bg-gray-100 px-2.5 py-1 rounded-lg hover:bg-brand-green hover:text-white transition-colors">
                        <UserPlus className="w-4 h-4" />
                        Sumar
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {showCreateModal && (
        <RegisterPlayerModal
          onClose={() => setShowCreateModal(false)}
          onPlayerCreated={(newId) => {
            assignPlayerToTeam(targetTeamId, newId);
            onClose();
          }}
        />
      )}
    </>
  );
};
