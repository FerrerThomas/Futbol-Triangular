import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { CheckCircle2, ChevronRight, Users, Play, Trophy, Share2, UserPlus, Sparkles } from 'lucide-react';
import { AllRankingsModal } from './AllRankingsModal';
import { RegisterPlayerModal } from './RegisterPlayerModal';

export const HomeView: React.FC = () => {
  const {
    currentFecha,
    globalRankings,
    isUserConfirmed,
    toggleUserConfirmation,
    setCurrentView,
    players
  } = useTournament();

  const [showAllRankings, setShowAllRankings] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  const top4 = globalRankings.slice(0, 4);
  const hasPlayers = players.length > 0;

  const handleWhatsAppShare = async () => {
    const appUrl = 'https://futbol-triangular-laplata.vercel.app/';
    const rawMessage =
      `⚽ *¡TORNEO TRIANGULAR - FECHA #${currentFecha.numeroFecha}!* ⚽\n\n` +
      `📅 *Fecha:* ${currentFecha.fechaFormateada} - ${currentFecha.hora} hs\n` +
      `🏟 *Sede:* ${currentFecha.sede}\n` +
      `👥 *Confirmados:* ${currentFecha.confirmadosCount}/${currentFecha.maxJugadores}\n\n` +
      `¡Confirmá tu asistencia o sumate al torneo acá!\n` +
      `👉 ${appUrl}`;

    // 1. En celulares: Usar Web Share API nativo si está disponible
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'TRIANGULAR - Torneo de Fútbol',
          text: rawMessage,
        });
        return;
      } catch (err) {
        // Si el usuario canceló el diálogo nativo, no hacemos nada
        if ((err as Error).name === 'AbortError') return;
      }
    }

    // 2. Fallback estándar compatible con WhatsApp Web y WhatsApp móvil
    const encodedText = encodeURIComponent(rawMessage);
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodedText}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6 page-transition">
      {/* 1. SECCIÓN PRÓXIMA FECHA */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-athletic-header text-3xl font-black text-gray-900 tracking-wide">
            PRÓXIMA FECHA
          </h2>
          <span className="px-3 py-1 rounded-md bg-[#e4efe7] text-brand-green font-athletic-header text-base font-bold tracking-wider">
            SÁB {currentFecha.hora}
          </span>
        </div>

        {/* Hero Card */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-card border border-gray-100/80">
          {/* Banner Image Container */}
          <div className="relative h-44 w-full overflow-hidden">
            <img
              src="/images/stadium_night.jpg"
              alt="Cancha de fútbol iluminada"
              className="w-full h-full object-cover object-center scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-between p-4">
              <div>
                <span className="inline-block text-xs font-bold font-athletic tracking-widest text-white/90 uppercase bg-black/40 px-2 py-0.5 rounded">
                  FECHA {currentFecha.numeroFecha}
                </span>
              </div>

              <div className="flex items-end justify-between">
                <h3 className="text-white font-extrabold text-2xl tracking-tight drop-shadow-md">
                  {currentFecha.nombreTorneo}
                </h3>
                <div className="flex items-center gap-1.5 bg-[#0d5c2f]/90 backdrop-blur-sm text-white px-3 py-1 rounded-lg text-xs font-bold shadow-sm">
                  <span>🏟</span>
                  <span>{currentFecha.sede}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card Bottom: Status & Confirm Button */}
          <div className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold text-gray-700 tracking-wider uppercase">
                CONFIRMADOS
              </p>
              <p className="font-brand-italic text-3xl font-black text-brand-green leading-none mt-0.5">
                {currentFecha.confirmadosCount}
                <span className="text-gray-400 font-bold text-xl ml-1 font-sans">
                  /{currentFecha.maxJugadores}
                </span>
              </p>
            </div>

            <button
              onClick={toggleUserConfirmation}
              className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-athletic-header text-xl tracking-wider transition-all duration-200 shadow-sm active:scale-95 ${isUserConfirmed
                ? 'bg-brand-green text-white hover:bg-brand-darkGreen'
                : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200'
                }`}
            >
              <span>{isUserConfirmed ? 'CONFIRMADO' : 'CONFIRMAR'}</span>
              <CheckCircle2 className={`w-5 h-5 ${isUserConfirmed ? 'stroke-white' : 'stroke-gray-500'}`} />
            </button>
          </div>
        </div>

        {/* WhatsApp & Register Quick Actions */}
        <div className="grid grid-cols-2 gap-2.5 mt-3">
          <button
            onClick={handleWhatsAppShare}
            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#25D366]/10 border border-[#25D366]/40 text-[#128C7E] font-athletic text-sm font-black hover:bg-[#25D366]/20 transition-colors shadow-xs"
          >
            <Share2 className="w-4 h-4 text-[#25D366]" />
            <span>Invitar por WhatsApp</span>
          </button>

          <button
            onClick={() => setShowRegisterModal(true)}
            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-brand-softGreen border border-brand-green/30 text-brand-green font-athletic text-sm font-black hover:bg-brand-green hover:text-white transition-colors shadow-xs"
          >
            <UserPlus className="w-4 h-4" />
            <span>Crear mi Jugador</span>
          </button>
        </div>

        {/* Main Shortcuts */}
        <div className="grid grid-cols-2 gap-3 mt-2.5">
          <button
            onClick={() => setCurrentView('teams')}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white border border-gray-200 text-gray-800 font-athletic-header text-lg hover:border-brand-green hover:text-brand-green transition-colors shadow-sm"
          >
            <Users className="w-5 h-5 text-brand-green" />
            <span>Armar Equipos</span>
          </button>

          <button
            onClick={() => setCurrentView('live')}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0d5c2f] text-white font-athletic-header text-lg hover:bg-brand-darkGreen transition-colors shadow-sm"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>En Vivo</span>
          </button>
        </div>
      </section>

      {/* 2. SECCIÓN RANKING GLOBAL */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-athletic-header text-3xl font-black text-gray-900 tracking-wide">
            RANKING GLOBAL
          </h2>
          {hasPlayers && (
            <button
              onClick={() => setShowAllRankings(true)}
              className="font-athletic-header text-sm font-bold text-brand-green hover:underline flex items-center gap-0.5 tracking-wider uppercase"
            >
              <span>VER TODOS</span>
              <ChevronRight className="w-4 h-4 stroke-[3]" />
            </button>
          )}
        </div>

        {/* Leaderboard Table Card */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-card border border-gray-100 divide-y divide-gray-100">
          {/* Table Header */}
          <div className="grid grid-cols-12 px-4 py-2.5 bg-gray-50/70 text-[11px] font-bold uppercase tracking-wider text-gray-500">
            <span className="col-span-2 text-center">POS</span>
            <span className="col-span-6">JUGADOR</span>
            <span className="col-span-2 text-center text-sm">🏆</span>
            <span className="col-span-2 text-right">GOLES</span>
          </div>

          {/* Rows or Empty State */}
          {!hasPlayers ? (
            <div className="p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-brand-softGreen text-brand-green mx-auto flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <p className="font-bold text-sm text-gray-800">
                Aún no hay jugadores registrados en el torneo.
              </p>
              <p className="text-xs text-gray-500 max-w-xs mx-auto">
                Registrate vos o sumá a tus amigos para armar los 3 equipos del Triangular.
              </p>
              <button
                onClick={() => setShowRegisterModal(true)}
                className="btn-primary py-2.5 px-4 text-xs font-bold font-athletic inline-flex items-center gap-2 mt-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>+ Registrar Primer Jugador</span>
              </button>
            </div>
          ) : (
            top4.map((player) => {
              const isFirst = player.posicion === 1 && player.fechasCampeon > 0;
              const isSecond = player.posicion === 2 && player.fechasCampeon > 0;
              const isThird = player.posicion === 3 && player.fechasCampeon > 0;

              return (
                <div
                  key={player.jugadorId}
                  className={`grid grid-cols-12 items-center px-4 py-3 transition-colors ${isFirst
                    ? 'bg-[#fefce8]/80 hover:bg-[#fef9c3]'
                    : 'hover:bg-gray-50/80'
                    }`}
                >
                  {/* Position Number */}
                  <div className="col-span-2 text-center">
                    <span
                      className={`font-athletic-header text-2xl font-black ${isFirst
                        ? 'text-[#854d0e]'
                        : isSecond
                          ? 'text-gray-700'
                          : isThird
                            ? 'text-[#9a3412]'
                            : 'text-gray-400'
                        }`}
                    >
                      {player.posicion}
                    </span>
                  </div>

                  {/* Player Profile & Name */}
                  <div className="col-span-6 flex items-center gap-3">
                    {player.avatarUrl ? (
                      <img
                        src={player.avatarUrl}
                        alt={player.nombre}
                        className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm ring-1 ring-black/5"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-sm text-gray-600 border-2 border-white shadow-sm ring-1 ring-black/5 font-athletic">
                        {player.nombre.slice(0, 2).toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="font-bold text-gray-900 text-sm truncate">
                        {player.nombre}
                      </p>
                      {player.apodo && (
                        <p className="text-[10px] font-medium text-gray-400">
                          "{player.apodo}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Trophies (Fechas Campeón) */}
                  <div className="col-span-2 text-center font-numeric font-bold text-gray-800 text-base">
                    {player.fechasCampeon}
                  </div>

                  {/* Goals */}
                  <div className="col-span-2 text-right font-numeric font-bold text-gray-800 text-base pr-1">
                    {player.golesTotales}
                  </div>
                </div>
              );
            })
          )}

          {/* Insight / Record Alert Callout at bottom (only when players exist) */}
          {hasPlayers && (
            <div className="p-4 bg-[#fffbeb] border-t border-amber-100 flex items-start gap-3">
              <span className="text-xl leading-none">💡</span>
              <p className="text-xs text-amber-900 leading-relaxed font-medium">
                ¡Cada sábado es una nueva oportunidad! Los 5 integrantes del equipo campeón suman +1 Fecha Ganada 🏆.
              </p>
            </div>
          )}
        </div>

        {/* View Past Dates Button */}
        <div className="mt-3 text-center">
          <button
            onClick={() => setCurrentView('summary')}
            className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-brand-green transition-colors uppercase tracking-wider py-1"
          >
            <Trophy className="w-4 h-4 text-brand-green" />
            <span>Ver Historial de Fechas Disputadas</span>
          </button>
        </div>
      </section>

      {/* Modal Todos los Rankings */}
      {showAllRankings && (
        <AllRankingsModal onClose={() => setShowAllRankings(false)} />
      )}

      {/* Modal Crear Jugador */}
      {showRegisterModal && (
        <RegisterPlayerModal onClose={() => setShowRegisterModal(false)} />
      )}
    </div>
  );
};
