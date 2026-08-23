import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import type { TeamId } from '../types';
import { UserPlus, RotateCcw, Home, ChevronDown, ChevronUp, CheckCircle2, Calendar } from 'lucide-react';
import { TriangularRuleEngine } from '../services/ruleEngine';
import { TeamDateDetailModal } from './TeamDateDetailModal';

export const SummaryView: React.FC = () => {
  const {
    allSummaries,
    selectedSummaryFechaId,
    setSelectedSummaryFechaId,
    currentSelectedSummary,
    setCurrentView
  } = useTournament();

  const [showMatchesList, setShowMatchesList] = useState(false);
  const [selectedTeamModal, setSelectedTeamModal] = useState<TeamId | null>(null);

  if (!currentSelectedSummary) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-gray-500 font-bold">Aún no se ha cerrado ninguna fecha.</p>
        <button
          onClick={() => setCurrentView('home')}
          className="btn-primary"
        >
          Volver al Inicio
        </button>
      </div>
    );
  }

  const { campeon, subcampeon, tercero, pichichi, fechaTexto, partidosDisputados } = currentSelectedSummary;

  return (
    <div className="space-y-5 page-transition pb-6">
      {/* 1. SELECTOR DE TODAS LAS FECHAS JUGADAS */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-widest text-gray-400 font-athletic flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-brand-green" />
            <span>HISTORIAL DE FECHAS DISPUTADAS</span>
          </span>
          <span className="text-xs font-bold text-brand-green font-athletic">
            {allSummaries.length} FECHAS
          </span>
        </div>

        {/* Carousel / Pill List of Played Dates */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {allSummaries.map((s) => {
            const isSelected = s.fechaId === selectedSummaryFechaId;
            return (
              <button
                key={s.fechaId}
                onClick={() => setSelectedSummaryFechaId(s.fechaId)}
                className={`py-2 px-3.5 rounded-xl font-athletic text-sm font-bold whitespace-nowrap transition-all duration-200 flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-brand-green text-white shadow-sm ring-2 ring-brand-green/30 scale-105'
                    : 'bg-white border border-gray-200 text-gray-700 hover:border-gray-300'
                }`}
              >
                <span>FECHA #{s.numeroFecha}</span>
                <span className={`text-[10px] ${isSelected ? 'text-[#ccff00]' : 'text-gray-400'}`}>
                  🏆 {s.campeon.equipoNombre}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. HEADER TITLE & SUBTITLE */}
      <div className="text-center pt-1">
        <h2 className="font-athletic-header text-4xl font-black text-gray-900 tracking-wide">
          RESUMEN DE FECHA
        </h2>
        <p className="text-sm font-semibold text-gray-500 mt-0.5">
          {fechaTexto}
        </p>
      </div>

      {/* 3. PODIUM CARDS (CLICKABLES) */}
      <div className="space-y-3.5">
        {/* 1ER PUESTO - CAMPEÓN */}
        <div
          onClick={() => setSelectedTeamModal(campeon.equipoId)}
          className="bg-[#14171a] text-white rounded-3xl p-5 shadow-card relative overflow-hidden flex items-center justify-between border border-gray-900 cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all group"
        >
          <div className="flex items-center gap-4 z-10">
            <div className="w-14 h-14 rounded-2xl bg-[#ccff00] text-gray-950 flex items-center justify-center font-athletic text-3xl font-black shadow-md group-hover:rotate-3 transition-transform">
              1
            </div>

            <div>
              <h3 className="font-brand-italic text-2xl font-black tracking-wider text-white">
                {campeon.equipoNombre}
              </h3>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-300">
                CAMPEÓN
              </p>
            </div>
          </div>

          <div className="text-right z-10">
            <span className="font-athletic-header text-4xl font-black text-[#ccff00] leading-none block">
              {campeon.puntos}
            </span>
            <span className="text-[11px] font-bold text-gray-400 font-athletic tracking-widest uppercase">
              PTS
            </span>
          </div>

          <span className="absolute -right-2 -bottom-6 font-athletic text-9xl font-black text-white/5 select-none pointer-events-none">
            1
          </span>
        </div>

        {/* 2DO PUESTO - SUBCAMPEÓN */}
        <div
          onClick={() => setSelectedTeamModal(subcampeon.equipoId)}
          className="bg-[#ccff00] text-gray-950 rounded-3xl p-5 shadow-card relative overflow-hidden flex items-center justify-between border border-[#b8e600] cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all group"
        >
          <div className="flex items-center gap-4 z-10">
            <div className="w-14 h-14 rounded-2xl bg-[#14171a] text-white flex items-center justify-center font-athletic text-3xl font-black shadow-md group-hover:rotate-3 transition-transform">
              2
            </div>

            <div>
              <h3 className="font-brand-italic text-2xl font-black tracking-wider text-gray-950">
                {subcampeon.equipoNombre}
              </h3>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-800">
                SUBCAMPEÓN
              </p>
            </div>
          </div>

          <div className="text-right z-10">
            <span className="font-athletic-header text-4xl font-black text-gray-950 leading-none block">
              {subcampeon.puntos}
            </span>
            <span className="text-[11px] font-bold text-gray-700 font-athletic tracking-widest uppercase">
              PTS
            </span>
          </div>

          <span className="absolute -right-2 -bottom-6 font-athletic text-9xl font-black text-black/10 select-none pointer-events-none">
            2
          </span>
        </div>

        {/* 3ER PUESTO */}
        <div
          onClick={() => setSelectedTeamModal(tercero.equipoId)}
          className="bg-white text-gray-900 rounded-3xl p-5 shadow-card relative overflow-hidden flex items-center justify-between border border-gray-200 cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all group"
        >
          <div className="flex items-center gap-4 z-10">
            <div className="w-14 h-14 rounded-2xl bg-gray-200 text-gray-700 flex items-center justify-center font-athletic text-3xl font-black shadow-sm group-hover:rotate-3 transition-transform">
              3
            </div>

            <div>
              <h3 className="font-brand-italic text-2xl font-black tracking-wider text-gray-900">
                {tercero.equipoNombre}
              </h3>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                3ER PUESTO
              </p>
            </div>
          </div>

          <div className="text-right z-10">
            <span className="font-athletic-header text-4xl font-black text-gray-900 leading-none block">
              {tercero.puntos}
            </span>
            <span className="text-[11px] font-bold text-gray-400 font-athletic tracking-widest uppercase">
              PTS
            </span>
          </div>

          <span className="absolute -right-2 -bottom-6 font-athletic text-9xl font-black text-gray-200/50 select-none pointer-events-none">
            3
          </span>
        </div>
      </div>

      {/* 4. PICHICHI DE LA FECHA CARD */}
      <div className="bg-[#0d5c2f] text-white rounded-3xl p-5 shadow-lg relative overflow-hidden">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-[#ccff00]/60 shadow-md bg-black/20">
              <img
                src={pichichi.avatarUrl || '/images/pichichi.jpg'}
                alt={pichichi.nombre}
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-200 font-athletic">
                PICHICHI DE LA FECHA
              </span>
              <h3 className="font-brand-italic text-3xl font-black text-white tracking-wide leading-tight">
                {pichichi.nombre.toUpperCase()}
              </h3>
            </div>
          </div>

          <button
            onClick={() => alert(`¡Felicitaciones a ${pichichi.nombre} por ser el Pichichi de la Fecha con ${pichichi.golesHoy} goles!`)}
            className="w-10 h-10 rounded-2xl bg-black/20 hover:bg-black/40 flex items-center justify-center text-white transition-colors"
            title="Compartir logro"
          >
            <UserPlus className="w-5 h-5" />
          </button>
        </div>

        {/* Goals Pill Bar */}
        <div className="mt-4 bg-[#c4f0bb] text-gray-950 py-2.5 px-4 rounded-2xl text-center shadow-inner">
          <span className="font-athletic-header text-3xl font-black leading-none block text-gray-950">
            {pichichi.golesHoy}
          </span>
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-700 font-athletic">
            GOLES HOY
          </span>
        </div>
      </div>

      {/* 5. DESGLOSE DE LOS 6 PARTIDOS DISPUTADOS */}
      {partidosDisputados && partidosDisputados.length > 0 && (
        <div className="bg-white rounded-2xl p-4 shadow-card border border-gray-100">
          <button
            onClick={() => setShowMatchesList(!showMatchesList)}
            className="w-full flex items-center justify-between text-left font-athletic-header text-lg font-black text-gray-900"
          >
            <span>PARTIDOS DISPUTADOS EN ESTA FECHA ({partidosDisputados.length})</span>
            {showMatchesList ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
          </button>

          {showMatchesList && (
            <div className="mt-3 pt-3 border-t border-gray-100 space-y-2 animate-fadeIn">
              {partidosDisputados.map((m) => (
                <div key={m.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black text-gray-400 font-athletic">PARTIDO #{m.ordenPartido}</span>
                    <span className="flex items-center gap-1 text-[11px] font-bold text-brand-green">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Finalizado
                    </span>
                  </div>
                  <div className="flex items-center justify-between font-bold text-sm text-gray-900">
                    <span>{TriangularRuleEngine.getTeamName(m.equipo1Id)}</span>
                    <span className="font-athletic text-xl font-black bg-white px-2.5 py-0.5 rounded-lg border border-gray-200">
                      {m.golesEquipo1} - {m.golesEquipo2}
                    </span>
                    <span>{TriangularRuleEngine.getTeamName(m.equipo2Id)}</span>
                  </div>

                  {/* Scorers list if any */}
                  {m.golesList.length > 0 && (
                    <div className="text-[11px] text-gray-600 bg-white p-2 rounded-lg border border-gray-100 flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-emerald-800">⚽ Goles:</span>
                      {m.golesList.map((g, idx) => (
                        <span key={idx} className="bg-gray-100 px-1.5 py-0.5 rounded font-semibold text-gray-700">
                          {TriangularRuleEngine.getTeamName(g.equipoId)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. ACTIONS */}
      <div className="space-y-3 pt-2">
        <button
          onClick={() => setCurrentView('home')}
          className="w-full py-4 px-6 rounded-2xl bg-brand-green text-white font-athletic-header text-2xl tracking-wider flex items-center justify-center gap-3 shadow-float hover:bg-brand-darkGreen active:scale-95 transition-all"
        >
          <Home className="w-6 h-6 stroke-[2.5]" />
          <span>IR AL HOME Y VER RANKING ACTUALIZADO</span>
        </button>

        <button
          onClick={() => setCurrentView('teams')}
          className="w-full py-3 px-4 rounded-xl bg-white border border-gray-300 text-gray-700 font-athletic-header text-lg tracking-wider flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors shadow-sm"
        >
          <RotateCcw className="w-5 h-5 text-gray-600" />
          <span>PREPARAR SIGUIENTE FECHA</span>
        </button>
      </div>

      {/* 7. MODAL DETALLE DEL EQUIPO EN LA FECHA */}
      {selectedTeamModal && currentSelectedSummary && (
        <TeamDateDetailModal
          teamId={selectedTeamModal}
          summary={currentSelectedSummary}
          onClose={() => setSelectedTeamModal(null)}
        />
      )}
    </div>
  );
};
