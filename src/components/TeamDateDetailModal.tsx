import React from 'react';
import { useTournament } from '../context/TournamentContext';
import type { TeamId, ResumenFechaResult } from '../types';
import { X, Shield, CheckCircle2, XCircle, MinusCircle } from 'lucide-react';
import { TriangularRuleEngine } from '../services/ruleEngine';

interface TeamDateDetailModalProps {
  teamId: TeamId;
  summary: ResumenFechaResult;
  onClose: () => void;
}

export const TeamDateDetailModal: React.FC<TeamDateDetailModalProps> = ({
  teamId,
  summary,
  onClose,
}) => {
  const { players, lineups } = useTournament();

  const teamName = TriangularRuleEngine.getTeamName(teamId);

  // Find team standings in this date
  const teamStanding = [summary.campeon, summary.subcampeon, summary.tercero].find(
    (t) => t.equipoId === teamId
  );

  // Filter the 4 matches where this team played
  const teamMatches = summary.partidosDisputados.filter(
    (m) => m.equipo1Id === teamId || m.equipo2Id === teamId
  );

  // Get players of this team in this date from lineups or mock assignment
  const assignedPlayers = lineups
    .filter((l) => l.equipoId === teamId)
    .map((l) => players.find((p) => p.id === l.jugadorId))
    .filter(Boolean);

  const teamPlayers = assignedPlayers.length > 0
    ? assignedPlayers
    : teamId === 'negro'
    ? players.slice(0, 5)
    : teamId === 'blanco'
    ? players.slice(5, 10)
    : players.slice(10, 15);

  // Calculate goals per player of this team in this date
  const goalsByPlayer: Record<string, number> = {};
  teamMatches.forEach((m) => {
    m.golesList
      .filter((g) => g.equipoId === teamId)
      .forEach((g) => {
        goalsByPlayer[g.jugadorId] = (goalsByPlayer[g.jugadorId] || 0) + 1;
      });
  });

  const getTeamTheme = () => {
    switch (teamId) {
      case 'negro':
        return {
          bg: 'bg-[#14171a]',
          text: 'text-white',
          badge: 'bg-[#ccff00] text-gray-950',
          accent: 'text-[#ccff00]',
          border: 'border-gray-900',
        };
      case 'blanco':
        return {
          bg: 'bg-white',
          text: 'text-gray-900',
          badge: 'bg-gray-200 text-gray-800',
          accent: 'text-gray-900',
          border: 'border-gray-300',
        };
      case 'pechera':
        return {
          bg: 'bg-[#ccff00]',
          text: 'text-gray-950',
          badge: 'bg-[#14171a] text-white',
          accent: 'text-gray-950',
          border: 'border-[#b8e600]',
        };
    }
  };

  const theme = getTeamTheme();

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end justify-center p-0 animate-fadeIn">
      <div className="bg-white w-full max-w-[480px] rounded-t-3xl p-5 max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Handle */}
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-3" />

        {/* Header Card */}
        <div className={`${theme.bg} ${theme.text} p-4 rounded-2xl relative overflow-hidden shadow-md border ${theme.border}`}>
          <div className="flex items-start justify-between relative z-10">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl ${theme.badge} flex items-center justify-center font-athletic text-2xl font-black shadow-sm`}>
                {teamStanding ? teamStanding.posicion : '•'}
              </div>

              <div>
                <h3 className="font-brand-italic text-2xl font-black tracking-wide leading-tight">
                  {teamName.toUpperCase()}
                </h3>
                <p className="text-xs font-bold uppercase tracking-wider opacity-80">
                  {teamStanding?.posicion === 1
                    ? '🏆 CAMPEÓN DE LA FECHA'
                    : teamStanding?.posicion === 2
                    ? '🥈 SUBCAMPEÓN DE LA FECHA'
                    : '🥉 3ER PUESTO'}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 flex items-center justify-center text-white transition-colors"
            >
              <X className="w-4 h-4 stroke-[3]" />
            </button>
          </div>

          {/* Quick Stats Bar */}
          {teamStanding && (
            <div className="grid grid-cols-4 gap-2 mt-4 pt-3 border-t border-white/15 text-center">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-70 block font-athletic">
                  PUNTOS
                </span>
                <span className="font-athletic text-2xl font-black leading-none">
                  {teamStanding.puntos}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-70 block font-athletic">
                  PJ (G-E-P)
                </span>
                <span className="font-athletic text-lg font-black leading-none">
                  {teamStanding.jugados} ({teamStanding.ganados}-{teamStanding.empatados}-{teamStanding.perdidos})
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-70 block font-athletic">
                  GF / GC
                </span>
                <span className="font-athletic text-lg font-black leading-none">
                  {teamStanding.golesFavor}/{teamStanding.golesContra}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-70 block font-athletic">
                  DIF. GOL
                </span>
                <span className="font-athletic text-lg font-black leading-none">
                  {teamStanding.diferenciaGol > 0 ? `+${teamStanding.diferenciaGol}` : teamStanding.diferenciaGol}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto flex-1 mt-4 space-y-4 pr-1">
          {/* Section: Partidos del Equipo en esta Fecha */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-gray-500 font-athletic mb-2 flex items-center gap-1.5">
              <span>⚽</span>
              <span>PARTIDOS Y GOLEADORES ({teamMatches.length} PARTIDOS)</span>
            </h4>

            {teamMatches.length === 0 ? (
              <p className="text-xs text-gray-400 italic p-3 bg-gray-50 rounded-xl">
                No hay partidos registrados para este equipo en esta fecha.
              </p>
            ) : (
              <div className="space-y-2.5">
                {teamMatches.map((m) => {
                  const isTeam1 = m.equipo1Id === teamId;
                  const myGoals = isTeam1 ? m.golesEquipo1 : m.golesEquipo2;
                  const rivalGoals = isTeam1 ? m.golesEquipo2 : m.golesEquipo1;
                  const rivalId = isTeam1 ? m.equipo2Id : m.equipo1Id;
                  const rivalName = TriangularRuleEngine.getTeamName(rivalId);

                  const isWin = myGoals > rivalGoals;
                  const isDraw = myGoals === rivalGoals;

                  const myTeamGoalsList = m.golesList.filter((g) => g.equipoId === teamId);
                  const rivalGoalsList = m.golesList.filter((g) => g.equipoId === rivalId);

                  return (
                    <div
                      key={m.id}
                      className="bg-gray-50 border border-gray-200/80 rounded-2xl p-3.5 space-y-2 hover:border-gray-300 transition-all"
                    >
                      {/* Match Header */}
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black text-gray-400 font-athletic">
                          PARTIDO #{m.ordenPartido} DE LA FECHA
                        </span>

                        <span
                          className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md flex items-center gap-1 ${
                            isWin
                              ? 'bg-emerald-100 text-emerald-800'
                              : isDraw
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {isWin ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" /> Ganó (+3 pts)
                            </>
                          ) : isDraw ? (
                            <>
                              <MinusCircle className="w-3 h-3" /> Empate (+1 pt)
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3" /> Perdió (0 pts)
                            </>
                          )}
                        </span>
                      </div>

                      {/* Match Score Display */}
                      <div className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-gray-100 font-bold text-sm">
                        <span className="text-gray-900 font-extrabold">{teamName}</span>
                        <div className="font-athletic text-2xl font-black px-3 py-0.5 rounded-lg bg-gray-100 text-gray-950">
                          {myGoals} - {rivalGoals}
                        </div>
                        <span className="text-gray-600">{rivalName}</span>
                      </div>

                      {/* Goalscorers Breakdown */}
                      <div className="text-xs pt-1 space-y-1">
                        {myTeamGoalsList.length > 0 ? (
                          <div className="flex items-start gap-1.5 text-gray-800">
                            <span className="font-bold text-emerald-700 shrink-0">⚽ Goles {teamName}:</span>
                            <div className="flex flex-wrap gap-1">
                              {myTeamGoalsList.map((g, idx) => {
                                const scorer = players.find((p) => p.id === g.jugadorId);
                                return (
                                  <span
                                    key={idx}
                                    className="bg-emerald-50 text-emerald-900 border border-emerald-200 px-1.5 py-0.5 rounded text-[11px] font-semibold"
                                  >
                                    {scorer?.nombre || 'Gol'}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <p className="text-[11px] text-gray-400 italic">Sin goles anotados en este partido.</p>
                        )}

                        {rivalGoalsList.length > 0 && (
                          <div className="flex items-start gap-1.5 text-gray-500 pt-0.5">
                            <span className="font-semibold shrink-0">⚽ Goles {rivalName}:</span>
                            <div className="flex flex-wrap gap-1">
                              {rivalGoalsList.map((g, idx) => {
                                const scorer = players.find((p) => p.id === g.jugadorId);
                                return (
                                  <span
                                    key={idx}
                                    className="bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded text-[10px]"
                                  >
                                    {scorer?.nombre || 'Gol'}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section: Integrantes del Equipo y Aporte Goleador */}
          <div className="pt-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-gray-500 font-athletic mb-2 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-brand-green" />
              <span>INTEGRANTES Y GOLES EN LA FECHA</span>
            </h4>

            <div className="bg-gray-50 border border-gray-200 rounded-2xl divide-y divide-gray-100 overflow-hidden">
              {teamPlayers.map((player) => {
                if (!player) return null;
                const playerGoals = goalsByPlayer[player.id] || 0;

                return (
                  <div key={player.id} className="flex items-center justify-between p-3">
                    <div className="flex items-center gap-2.5">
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

                      <div>
                        <p className="font-bold text-xs text-gray-900">{player.nombre}</p>
                        {player.apodo && <p className="text-[10px] text-gray-400">"{player.apodo}"</p>}
                      </div>
                    </div>

                    <div className="text-right">
                      {playerGoals > 0 ? (
                        <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-900 font-bold px-2 py-0.5 rounded-lg text-xs">
                          <span>⚽</span>
                          <span>{playerGoals} {playerGoals === 1 ? 'gol' : 'goles'}</span>
                        </span>
                      ) : (
                        <span className="text-[11px] text-gray-400">0 goles</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Close button */}
        <button
          onClick={onClose}
          className="w-full mt-4 py-3 rounded-xl bg-gray-100 text-gray-700 font-bold text-sm hover:bg-gray-200 transition-colors"
        >
          Cerrar Detalle
        </button>
      </div>
    </div>
  );
};
