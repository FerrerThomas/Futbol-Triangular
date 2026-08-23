import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import type { TeamId, Jugador } from '../types';
import { Plus, Minus, ArrowRight, Trophy, AlertTriangle, Shield, ChevronDown, ChevronUp } from 'lucide-react';
import { TriangularRuleEngine } from '../services/ruleEngine';

export const LiveMatchView: React.FC = () => {
  const {
    currentMatch,
    matches,
    lineups,
    players,
    consecutiveMatches,
    lastDecisionInfo,
    recordGoal,
    removeLastGoal,
    finishMatch,
    closeDate,
  } = useTournament();

  const [scorerModalTeam, setScorerModalTeam] = useState<TeamId | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  if (!currentMatch) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-gray-500 font-bold">No hay partido en juego actualmente.</p>
        <button
          onClick={closeDate}
          className="btn-primary"
        >
          Ir al Resumen de Fecha
        </button>
      </div>
    );
  }

  const getPlayersByTeam = (teamId: TeamId): Jugador[] => {
    const pIds = lineups.filter(l => l.equipoId === teamId).map(l => l.jugadorId);
    return players.filter(p => pIds.includes(p.id));
  };

  const consecutiveT1 = consecutiveMatches[currentMatch.equipo1Id] || 1;
  const consecutiveT2 = consecutiveMatches[currentMatch.equipo2Id] || 1;

  const isT1AtLimit = consecutiveT1 >= 2;
  const isT2AtLimit = consecutiveT2 >= 2;

  const isLastMatch = currentMatch.ordenPartido >= 6;

  const getTeamStyle = (teamId: TeamId) => {
    switch (teamId) {
      case 'negro':
        return { bg: 'bg-[#14171a]', text: 'text-white', badge: 'bg-white/20 text-white', border: 'border-gray-900' };
      case 'blanco':
        return { bg: 'bg-white', text: 'text-gray-900', badge: 'bg-gray-200 text-gray-800', border: 'border-gray-300' };
      case 'pechera':
        return { bg: 'bg-[#ccff00]', text: 'text-gray-950', badge: 'bg-black/20 text-gray-950', border: 'border-[#ccff00]' };
    }
  };

  const styleT1 = getTeamStyle(currentMatch.equipo1Id);
  const styleT2 = getTeamStyle(currentMatch.equipo2Id);
  const styleWait = getTeamStyle(currentMatch.equipoEnEsperaId);

  // Live standings
  const liveStandings = TriangularRuleEngine.calculateDateStandings(matches);

  return (
    <div className="space-y-5 page-transition pb-6">
      {/* 1. STATUS HEADER CON PROGRESO DE 6 PARTIDOS */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 font-athletic">
              TORNEO TRIANGULAR - FECHA OFICIAL
            </span>
            <h2 className="font-athletic-header text-3xl font-black text-gray-900 tracking-wide">
              PARTIDO {currentMatch.ordenPartido} DE 6
            </h2>
          </div>
          <div className="flex items-center gap-1.5 bg-red-50 text-red-600 px-3 py-1 rounded-full border border-red-200 text-xs font-black font-athletic tracking-wider animate-pulse">
            <span className="w-2 h-2 rounded-full bg-red-600" />
            <span>EN JUEGO</span>
          </div>
        </div>

        {/* 6 Matches Progress Dots */}
        <div className="grid grid-cols-6 gap-1.5 pt-1">
          {Array.from({ length: 6 }).map((_, idx) => {
            const matchNum = idx + 1;
            const isCompleted = matchNum < currentMatch.ordenPartido;
            const isCurrent = matchNum === currentMatch.ordenPartido;

            return (
              <div
                key={idx}
                className={`py-1 rounded-lg text-center font-athletic text-xs font-bold transition-all ${
                  isCompleted
                    ? 'bg-brand-green text-white shadow-xs'
                    : isCurrent
                    ? 'bg-[#ccff00] text-gray-950 font-black ring-2 ring-brand-green/30 scale-105 shadow-sm'
                    : 'bg-gray-200 text-gray-400'
                }`}
              >
                P{matchNum}
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. SCOREBOARD CARD */}
      <div className="bg-white rounded-3xl overflow-hidden shadow-card border border-gray-100 p-5">
        <div className="grid grid-cols-5 items-center gap-2">
          {/* Team 1 Box */}
          <div className="col-span-2 flex flex-col items-center text-center">
            <div className={`w-14 h-14 rounded-2xl ${styleT1.bg} border-2 ${styleT1.border} flex items-center justify-center shadow-md mb-2`}>
              <Shield className={`w-8 h-8 ${styleT1.text}`} />
            </div>
            <p className="font-athletic-header text-lg font-black text-gray-900 leading-tight">
              {TriangularRuleEngine.getTeamName(currentMatch.equipo1Id)}
            </p>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 ${isT1AtLimit ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-600'}`}>
              {consecutiveT1}/2 seguidos
            </span>

            {/* Score T1 */}
            <div className="mt-3 font-athletic text-6xl font-black text-gray-900">
              {currentMatch.golesEquipo1}
            </div>

            {/* Goal Button T1 */}
            <div className="flex items-center gap-1 mt-2">
              <button
                onClick={() => setScorerModalTeam(currentMatch.equipo1Id)}
                className="flex items-center gap-1 px-4 py-2 rounded-xl bg-brand-green text-white font-athletic-header text-base tracking-wider hover:bg-brand-darkGreen shadow-sm active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>GOL</span>
              </button>
            </div>
          </div>

          {/* VS Divider */}
          <div className="col-span-1 flex flex-col items-center justify-center">
            <span className="font-brand-italic text-2xl font-black text-gray-300">
              VS
            </span>
          </div>

          {/* Team 2 Box */}
          <div className="col-span-2 flex flex-col items-center text-center">
            <div className={`w-14 h-14 rounded-2xl ${styleT2.bg} border-2 ${styleT2.border} flex items-center justify-center shadow-md mb-2`}>
              <Shield className={`w-8 h-8 ${styleT2.text}`} />
            </div>
            <p className="font-athletic-header text-lg font-black text-gray-900 leading-tight">
              {TriangularRuleEngine.getTeamName(currentMatch.equipo2Id)}
            </p>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 ${isT2AtLimit ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-600'}`}>
              {consecutiveT2}/2 seguidos
            </span>

            {/* Score T2 */}
            <div className="mt-3 font-athletic text-6xl font-black text-gray-900">
              {currentMatch.golesEquipo2}
            </div>

            {/* Goal Button T2 */}
            <div className="flex items-center gap-1 mt-2">
              <button
                onClick={() => setScorerModalTeam(currentMatch.equipo2Id)}
                className="flex items-center gap-1 px-4 py-2 rounded-xl bg-brand-green text-white font-athletic-header text-base tracking-wider hover:bg-brand-darkGreen shadow-sm active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>GOL</span>
              </button>
            </div>
          </div>
        </div>

        {/* Goals Event Feed */}
        {currentMatch.golesList.length > 0 && (
          <div className="mt-5 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                Goles del Partido
              </span>
              <button
                onClick={() => removeLastGoal(currentMatch.id)}
                className="text-[11px] font-bold text-red-500 hover:underline flex items-center gap-1"
              >
                <Minus className="w-3 h-3" /> Deshacer último gol
              </button>
            </div>

            <div className="space-y-1.5">
              {currentMatch.golesList.map((g) => {
                const scorer = players.find(p => p.id === g.jugadorId);
                const teamName = TriangularRuleEngine.getTeamName(g.equipoId);
                return (
                  <div key={g.id} className="flex items-center justify-between bg-gray-50 px-3 py-1.5 rounded-lg text-xs">
                    <span className="font-bold text-gray-800 flex items-center gap-1.5">
                      <span>⚽</span>
                      <span>{scorer?.nombre || 'Jugador'}</span>
                    </span>
                    <span className="text-gray-500 font-semibold">{teamName}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 3. WAITING TEAM & RULE ENGINE BANNER */}
      <div className="bg-white rounded-2xl p-4 shadow-card border border-gray-100 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm">⏳</span>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Equipo en Espera
            </span>
          </div>
          <div className={`px-2.5 py-1 rounded-lg ${styleWait.bg} ${styleWait.text} text-xs font-athletic font-bold border ${styleWait.border}`}>
            {TriangularRuleEngine.getTeamName(currentMatch.equipoEnEsperaId)}
          </div>
        </div>

        {/* Rule explanation alert */}
        {(isT1AtLimit || isT2AtLimit) && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-900 font-medium leading-snug">
              <strong>Límite Físico:</strong>{' '}
              {isT1AtLimit && `${TriangularRuleEngine.getTeamName(currentMatch.equipo1Id)} ya completó 2 partidos seguidos. `}
              {isT2AtLimit && `${TriangularRuleEngine.getTeamName(currentMatch.equipo2Id)} ya completó 2 partidos seguidos. `}
              Al finalizar, entrará en descanso obligatorio.
            </p>
          </div>
        )}

        {lastDecisionInfo && (
          <p className="text-[11px] text-gray-600 bg-gray-50 p-2.5 rounded-lg font-medium">
            ℹ️ {lastDecisionInfo.reason}
          </p>
        )}
      </div>

      {/* 4. ACTIONS: FINISH MATCH & NEXT ROTATION */}
      <div className="space-y-3 pt-1">
        {isLastMatch ? (
          <button
            onClick={finishMatch}
            className="w-full py-4 px-6 rounded-2xl bg-[#0d5c2f] text-white font-athletic-header text-2xl tracking-wider flex items-center justify-center gap-3 shadow-float hover:bg-brand-darkGreen active:scale-95 transition-all ring-4 ring-brand-green/20"
          >
            <Trophy className="w-6 h-6 text-[#ccff00]" />
            <span>FINALIZAR PARTIDO 6 Y PROCLAMAR CAMPEÓN</span>
          </button>
        ) : (
          <button
            onClick={finishMatch}
            className="w-full py-4 px-6 rounded-2xl bg-brand-green text-white font-athletic-header text-2xl tracking-wider flex items-center justify-center gap-3 shadow-float hover:bg-brand-darkGreen active:scale-95 transition-all"
          >
            <span>FINALIZAR PARTIDO {currentMatch.ordenPartido} Y ROTAR</span>
            <ArrowRight className="w-6 h-6 stroke-[3]" />
          </button>
        )}
      </div>

      {/* 5. TABLA EN VIVO & HISTORIAL DESPLEGABLE */}
      <div className="bg-white rounded-2xl p-4 shadow-card border border-gray-100">
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="w-full flex items-center justify-between text-left font-athletic-header text-lg font-black text-gray-900"
        >
          <span>TABLA EN VIVO Y PARTIDOS DISPUTADOS</span>
          {showHistory ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
        </button>

        {showHistory && (
          <div className="mt-4 pt-3 border-t border-gray-100 space-y-4 animate-fadeIn">
            {/* Standings Table */}
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                Tabla de Posiciones de la Fecha
              </p>
              <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden text-xs">
                <div className="grid grid-cols-12 bg-gray-50 px-3 py-2 font-bold text-gray-500 text-[10px] uppercase">
                  <span className="col-span-1">#</span>
                  <span className="col-span-5">EQUIPO</span>
                  <span className="col-span-2 text-center">PJ</span>
                  <span className="col-span-2 text-center">DG</span>
                  <span className="col-span-2 text-right">PTS</span>
                </div>
                {liveStandings.map((t, idx) => (
                  <div key={t.equipoId} className="grid grid-cols-12 px-3 py-2 items-center font-medium">
                    <span className="col-span-1 font-bold text-gray-700">{idx + 1}</span>
                    <span className="col-span-5 font-bold text-gray-900">{t.equipoNombre}</span>
                    <span className="col-span-2 text-center text-gray-600">{t.jugados}</span>
                    <span className="col-span-2 text-center text-gray-600">{t.diferenciaGol > 0 ? `+${t.diferenciaGol}` : t.diferenciaGol}</span>
                    <span className="col-span-2 text-right font-bold text-brand-green text-sm">{t.puntos}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Completed Matches list */}
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                Partidos Finalizados ({matches.filter(m => m.estado === 'FINALIZADO').length})
              </p>
              <div className="space-y-1.5">
                {matches.filter(m => m.estado === 'FINALIZADO').map((m) => (
                  <div key={m.id} className="flex items-center justify-between bg-gray-50 p-2.5 rounded-xl text-xs border border-gray-100">
                    <span className="font-bold text-gray-500">P{m.ordenPartido}</span>
                    <span className="font-bold text-gray-800">
                      {TriangularRuleEngine.getTeamName(m.equipo1Id)} ({m.golesEquipo1}) vs ({m.golesEquipo2}) {TriangularRuleEngine.getTeamName(m.equipo2Id)}
                    </span>
                    <span className="text-[10px] font-bold text-brand-green bg-brand-softGreen px-2 py-0.5 rounded">
                      Finalizado
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODAL REGISTRO DE GOL */}
      {scorerModalTeam && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center p-0 animate-fadeIn">
          <div className="bg-white w-full max-w-[480px] rounded-t-3xl p-5 max-h-[80vh] flex flex-col shadow-2xl">
            <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-3" />
            <h3 className="font-athletic-header text-2xl font-black text-gray-900 mb-1">
              ¿QUIÉN ANOTÓ EL GOL?
            </h3>
            <p className="text-xs text-gray-500 font-semibold mb-4">
              {TriangularRuleEngine.getTeamName(scorerModalTeam)}
            </p>

            <div className="overflow-y-auto space-y-2 py-1">
              {getPlayersByTeam(scorerModalTeam).map((player) => (
                <button
                  key={player.id}
                  onClick={() => {
                    recordGoal(currentMatch.id, scorerModalTeam, player.id);
                    setScorerModalTeam(null);
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl border border-gray-200 hover:border-brand-green hover:bg-brand-softGreen/40 transition-all text-left"
                >
                  <div className="flex items-center gap-3">
                    {player.avatarUrl ? (
                      <img src={player.avatarUrl} alt={player.nombre} className="w-9 h-9 rounded-full object-cover" />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center font-bold text-xs text-gray-700">
                        {player.nombre.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{player.nombre}</p>
                      {player.apodo && <p className="text-xs text-gray-500">"{player.apodo}"</p>}
                    </div>
                  </div>
                  <span className="text-xs font-bold text-brand-green bg-brand-softGreen px-3 py-1 rounded-lg">
                    +1 Gol
                  </span>
                </button>
              ))}
            </div>

            <button
              onClick={() => setScorerModalTeam(null)}
              className="mt-4 py-2.5 rounded-xl bg-gray-100 text-gray-600 font-bold text-sm hover:bg-gray-200 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
