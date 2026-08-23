import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { X, Search } from 'lucide-react';

interface AllRankingsModalProps {
  onClose: () => void;
}

export const AllRankingsModal: React.FC<AllRankingsModalProps> = ({ onClose }) => {
  const { globalRankings } = useTournament();
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = globalRankings.filter(p =>
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.apodo && p.apodo.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center p-0 animate-fadeIn">
      <div className="bg-white w-full max-w-[480px] rounded-t-3xl p-5 max-h-[90vh] flex flex-col shadow-2xl">
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-3" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Tabla Acumulada</span>
            <h3 className="font-athletic-header text-2xl font-black text-gray-900 tracking-wide">
              RANKING COMPLETO ({globalRankings.length} JUGADORES)
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="relative my-3">
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar jugador..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-100 pl-10 pr-4 py-2.5 rounded-xl text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-green/30"
          />
        </div>

        {/* Table list */}
        <div className="overflow-y-auto flex-1 divide-y divide-gray-100">
          <div className="grid grid-cols-12 px-2 py-2 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
            <span className="col-span-2 text-center">POS</span>
            <span className="col-span-6">JUGADOR</span>
            <span className="col-span-2 text-center">🏆 FECHAS</span>
            <span className="col-span-2 text-right">⚽ GOLES</span>
          </div>

          {filtered.map((player) => (
            <div
              key={player.jugadorId}
              className={`grid grid-cols-12 items-center px-2 py-3 ${
                player.posicion === 1 ? 'bg-amber-50/60 font-semibold' : ''
              }`}
            >
              <div className="col-span-2 text-center font-athletic-header text-xl font-black text-gray-700">
                {player.posicion}
              </div>

              <div className="col-span-6 flex items-center gap-2.5">
                {player.avatarUrl ? (
                  <img
                    src={player.avatarUrl}
                    alt={player.nombre}
                    className="w-8 h-8 rounded-full object-cover border border-gray-200"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center font-bold text-xs text-gray-700">
                    {player.nombre.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="truncate">
                  <p className="text-xs font-bold text-gray-900 truncate">{player.nombre}</p>
                  {player.apodo && <p className="text-[10px] text-gray-400">"{player.apodo}"</p>}
                </div>
              </div>

              <div className="col-span-2 text-center font-numeric font-bold text-gray-800 text-sm">
                {player.fechasCampeon}
              </div>

              <div className="col-span-2 text-right font-numeric font-bold text-gray-800 text-sm pr-1">
                {player.golesTotales}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
