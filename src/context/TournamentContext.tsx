import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type {
  Jugador,
  Equipo,
  Fecha,
  Alineacion,
  Partido,
  Gol,
  RankingJugador,
  TeamId,
  ResumenFechaResult,
  ViewType
} from '../types';
import { TriangularRuleEngine } from '../services/ruleEngine';
import type { NextMatchDecision } from '../services/ruleEngine';
import { SupabaseService } from '../services/supabaseService';
import { isSupabaseConfigured } from '../services/supabaseClient';
import confetti from 'canvas-confetti';

export interface CreatePlayerData {
  nombre: string;
  apodo?: string;
  avatarUrl?: string;
  autoConfirm?: boolean;
}

interface TournamentContextType {
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  isLoading: boolean;
  isBackendConnected: boolean;
  players: Jugador[];
  teams: Equipo[];
  currentFecha: Fecha;
  availableSaturdays: { day: string; date: string; fullDate: string; active?: boolean }[];
  selectedSaturday: string;
  setSelectedSaturday: (date: string) => void;
  lineups: Alineacion[];
  confirmedPlayerIds: string[];
  isUserConfirmed: boolean;
  toggleUserConfirmation: () => void;
  createPlayer: (data: CreatePlayerData) => Promise<Jugador>;
  
  // Teams management
  assignPlayerToTeam: (teamId: TeamId, playerId: string) => void;
  removePlayerFromTeam: (playerId: string) => void;
  autoAssignTeams: () => void;
  clearTeams: () => void;
  
  // Live Match management
  matches: Partido[];
  currentMatchIndex: number;
  currentMatch: Partido | null;
  consecutiveMatches: Record<TeamId, number>;
  lastDecisionInfo: NextMatchDecision | null;
  startLiveTournament: () => void;
  recordGoal: (matchId: string, teamId: TeamId, playerId: string) => void;
  removeLastGoal: (matchId: string) => void;
  finishMatch: () => void;
  
  // Summary & Historical Dates
  allSummaries: ResumenFechaResult[];
  selectedSummaryFechaId: string;
  setSelectedSummaryFechaId: (fechaId: string) => void;
  currentSelectedSummary: ResumenFechaResult | null;
  closeDate: () => void;
  globalRankings: RankingJugador[];
  resetDataToDefaults: () => void;
  refreshData: () => Promise<void>;
}

import { getUpcomingSaturdays } from '../utils/dateUtils';

const TEAMS: Equipo[] = [
  { id: 'negro', nombre: 'TEAM NEGRO', colorHex: '#14171a', theme: 'negro' },
  { id: 'blanco', nombre: 'TEAM BLANCO', colorHex: '#ffffff', theme: 'blanco' },
  { id: 'pechera', nombre: 'TEAM PECHERA', colorHex: '#ccff00', theme: 'pechera' },
];

const DYNAMIC_SATURDAYS = getUpcomingSaturdays(5);

const TournamentContext = createContext<TournamentContextType | undefined>(undefined);

export const TournamentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<ViewType>('home');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [players, setPlayers] = useState<Jugador[]>([]);
  const [teams] = useState<Equipo[]>(TEAMS);
  const [availableSaturdays] = useState(DYNAMIC_SATURDAYS);
  const [selectedSaturday, setSelectedSaturdayState] = useState<string>(DYNAMIC_SATURDAYS[0].fullDate);

  const [currentFecha, setCurrentFecha] = useState<Fecha>({
    id: '00000000-0000-0000-0000-000000000001',
    numeroFecha: 1,
    nombreTorneo: 'Copa Triangular',
    fechaCalendario: DYNAMIC_SATURDAYS[0].isoDate,
    fechaFormateada: DYNAMIC_SATURDAYS[0].fullDate,
    hora: '14:00',
    sede: 'Sede Central',
    estado: 'PROXIMA',
    confirmadosCount: 0,
    maxJugadores: 15,
    totalPartidosFecha: 6,
  });

  const setSelectedSaturday = (fullDate: string) => {
    setSelectedSaturdayState(fullDate);
    const found = availableSaturdays.find(s => s.fullDate === fullDate);
    if (found) {
      setCurrentFecha(prev => ({
        ...prev,
        fechaCalendario: found.isoDate,
        fechaFormateada: found.fullDate,
      }));
    }
  };

  const [confirmedPlayerIds, setConfirmedPlayerIds] = useState<string[]>([]);
  const [isUserConfirmed, setIsUserConfirmed] = useState(false);
  const [lineups, setLineups] = useState<Alineacion[]>([]);
  const [dbRankings, setDbRankings] = useState<RankingJugador[] | null>(null);

  // Live match state
  const [matches, setMatches] = useState<Partido[]>([]);
  const [currentMatchIndex, setCurrentMatchIndex] = useState<number>(0);
  const [consecutiveMatches, setConsecutiveMatches] = useState<Record<TeamId, number>>({
    negro: 0,
    blanco: 0,
    pechera: 0,
  });
  const [lastDecisionInfo, setLastDecisionInfo] = useState<NextMatchDecision | null>(null);

  // Historical Summaries
  const [allSummaries, setAllSummaries] = useState<ResumenFechaResult[]>([]);
  const [selectedSummaryFechaId, setSelectedSummaryFechaId] = useState<string>('');

  // 1. CARGA INICIAL COMPLETA DESDE SUPABASE
  const refreshData = useCallback(async () => {
    setIsLoading(true);
    try {
      if (isSupabaseConfigured) {
        // A. Cargar Jugadores
        const dbPlayers = await SupabaseService.getPlayers();
        const loadedPlayers = dbPlayers || [];
        setPlayers(loadedPlayers);

        // B. Cargar Ranking Global desde la Vista SQL
        const dbRank = await SupabaseService.getGlobalRanking();
        if (dbRank) setDbRankings(dbRank);

        // C. Cargar Próxima Fecha
        const dbFecha = await SupabaseService.getCurrentOrNextFecha();
        if (dbFecha) {
          setCurrentFecha(dbFecha);

          // D. Cargar Confirmaciones para la fecha activa
          const dbConfirmations = await SupabaseService.getConfirmations(dbFecha.id);
          if (dbConfirmations) {
            setConfirmedPlayerIds(dbConfirmations);
            setIsUserConfirmed(dbConfirmations.length > 0);
          }

          // E. Cargar Alineaciones para la fecha activa
          const dbLineups = await SupabaseService.getLineups(dbFecha.id);
          if (dbLineups) {
            setLineups(dbLineups);
          }

          // F. Cargar Partidos de la fecha activa si está en juego
          const dbMatches = await SupabaseService.getMatches(dbFecha.id);
          if (dbMatches && dbMatches.length > 0) {
            setMatches(dbMatches);
            const activeIdx = dbMatches.findIndex(m => m.estado === 'EN_JUEGO');
            setCurrentMatchIndex(activeIdx !== -1 ? activeIdx : dbMatches.length - 1);
          }
        }

        // G. Cargar Resúmenes Históricos de Fechas Finalizadas
        const summaries = await SupabaseService.getHistoricalSummaries(loadedPlayers);
        if (summaries && summaries.length > 0) {
          setAllSummaries(summaries);
          setSelectedSummaryFechaId(summaries[0].fechaId);
        }
      }
    } catch (err) {
      console.error('Error al sincronizar con Supabase:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Ranking global (calculado a partir de la vista de Supabase o fallback)
  const globalRankings: RankingJugador[] = React.useMemo(() => {
    if (dbRankings && dbRankings.length > 0) {
      return dbRankings;
    }
    return players.map((p, idx) => ({
      jugadorId: p.id,
      nombre: p.nombre,
      apodo: p.apodo,
      avatarUrl: p.avatarUrl,
      fechasCampeon: 0,
      golesTotales: 0,
      partidosJugados: 0,
      posicion: idx + 1
    }));
  }, [players, dbRankings]);

  const currentSelectedSummary = React.useMemo(() => {
    return allSummaries.find(s => s.fechaId === selectedSummaryFechaId) || allSummaries[0] || null;
  }, [allSummaries, selectedSummaryFechaId]);

  // Confirmación interactiva
  const toggleUserConfirmation = async () => {
    const nextState = !isUserConfirmed;
    setIsUserConfirmed(nextState);

    // Actualizar conteo local
    setCurrentFecha(f => ({
      ...f,
      confirmadosCount: nextState ? f.confirmadosCount + 1 : Math.max(0, f.confirmadosCount - 1)
    }));

    if (nextState) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.75 },
        colors: ['#0d5c2f', '#ccff00', '#ffffff']
      });
    }

    if (isSupabaseConfigured && players.length > 0) {
      const defaultUserId = players[0]?.id || currentFecha.id;
      await SupabaseService.toggleConfirmation(currentFecha.id, defaultUserId, nextState);
    }
  };

  // Crear jugador en Supabase
  const createPlayer = async (data: CreatePlayerData): Promise<Jugador> => {
    let newPlayer: Jugador;

    if (isSupabaseConfigured) {
      const dbPlayer = await SupabaseService.createPlayer({
        nombre: data.nombre,
        apodo: data.apodo,
        avatarUrl: data.avatarUrl,
      });

      newPlayer = dbPlayer || {
        id: `p-${Date.now()}`,
        nombre: data.nombre,
        apodo: data.apodo,
        avatarUrl: data.avatarUrl,
        activo: true,
      };
    } else {
      newPlayer = {
        id: `p-${Date.now()}`,
        nombre: data.nombre,
        apodo: data.apodo,
        avatarUrl: data.avatarUrl,
        activo: true,
      };
    }

    setPlayers(prev => [newPlayer, ...prev]);

    if (data.autoConfirm) {
      setConfirmedPlayerIds(prev => [...prev, newPlayer.id]);
      setCurrentFecha(f => ({ ...f, confirmadosCount: Math.min(15, f.confirmadosCount + 1) }));
      if (isSupabaseConfigured) {
        SupabaseService.toggleConfirmation(currentFecha.id, newPlayer.id, true);
      }
    }

    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#0d5c2f', '#ccff00', '#ffffff']
    });

    return newPlayer;
  };

  const assignPlayerToTeam = (teamId: TeamId, playerId: string) => {
    const filtered = lineups.filter(l => l.jugadorId !== playerId);
    const teamCount = filtered.filter(l => l.equipoId === teamId).length;
    if (teamCount >= 5) {
      alert(`El ${TriangularRuleEngine.getTeamName(teamId)} ya tiene los 5 jugadores completos.`);
      return;
    }
    const newLineups = [...filtered, { fechaId: currentFecha.id, equipoId: teamId, jugadorId: playerId }];
    setLineups(newLineups);

    if (isSupabaseConfigured) {
      SupabaseService.saveLineups(currentFecha.id, newLineups);
    }
  };

  const removePlayerFromTeam = (playerId: string) => {
    const newLineups = lineups.filter(l => l.jugadorId !== playerId);
    setLineups(newLineups);
    if (isSupabaseConfigured) {
      SupabaseService.saveLineups(currentFecha.id, newLineups);
    }
  };

  const autoAssignTeams = () => {
    const pool = [...players].sort(() => 0.5 - Math.random()).slice(0, 15);
    const newLineups: Alineacion[] = [];

    pool.forEach((player, idx) => {
      let teamId: TeamId = 'negro';
      if (idx >= 5 && idx < 10) teamId = 'blanco';
      if (idx >= 10) teamId = 'pechera';

      newLineups.push({
        fechaId: currentFecha.id,
        equipoId: teamId,
        jugadorId: player.id
      });
    });

    setLineups(newLineups);
    if (isSupabaseConfigured) {
      SupabaseService.saveLineups(currentFecha.id, newLineups);
    }

    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const clearTeams = () => {
    setLineups([]);
    if (isSupabaseConfigured) {
      SupabaseService.saveLineups(currentFecha.id, []);
    }
  };

  const startLiveTournament = async () => {
    if (lineups.length < 15) {
      if (!confirm('Aún no tienes los 15 jugadores asignados (5 por equipo). ¿Deseas autocompletar e iniciar de todas formas?')) {
        return;
      }
      autoAssignTeams();
    }

    const match1: Partido = {
      id: `m-${Date.now()}-1`,
      fechaId: currentFecha.id,
      ordenPartido: 1,
      equipo1Id: 'negro',
      equipo2Id: 'blanco',
      golesEquipo1: 0,
      golesEquipo2: 0,
      estado: 'EN_JUEGO',
      equipoEnEsperaId: 'pechera',
      golesList: []
    };

    setMatches([match1]);
    setCurrentMatchIndex(0);
    setConsecutiveMatches({ negro: 1, blanco: 1, pechera: 0 });
    setLastDecisionInfo({
      nextMatchNumber: 1,
      nextEquipo1Id: 'negro',
      nextEquipo2Id: 'blanco',
      nextWaitingTeamId: 'pechera',
      reason: 'Arranque del Triangular: Partido 1 de 6 (Team Negro vs Team Blanco. Team Pechera en espera).',
      isPhysicalLimitTriggered: false,
      isLastMatch: false
    });

    setCurrentFecha(f => ({ ...f, estado: 'EN_CURSO' }));
    if (isSupabaseConfigured) {
      SupabaseService.saveMatch(match1);
    }
    setCurrentView('live');
  };

  const currentMatch = matches[currentMatchIndex] || null;

  const recordGoal = async (matchId: string, teamId: TeamId, playerId: string) => {
    const newGoal: Gol = {
      id: `g-${Date.now()}`,
      partidoId: matchId,
      jugadorId: playerId,
      equipoId: teamId
    };

    setMatches(prev => prev.map(m => {
      if (m.id !== matchId) return m;
      const g1 = teamId === m.equipo1Id ? m.golesEquipo1 + 1 : m.golesEquipo1;
      const g2 = teamId === m.equipo2Id ? m.golesEquipo2 + 1 : m.golesEquipo2;

      const updated = {
        ...m,
        golesEquipo1: g1,
        golesEquipo2: g2,
        golesList: [...m.golesList, newGoal]
      };

      if (isSupabaseConfigured) {
        SupabaseService.saveMatch(updated);
        SupabaseService.recordGoal(matchId, teamId, playerId);
      }

      return updated;
    }));

    confetti({
      particleCount: 50,
      spread: 50,
      origin: { y: 0.5 },
      colors: teamId === 'pechera' ? ['#ccff00', '#111827'] : ['#0d5c2f', '#ffffff']
    });
  };

  const removeLastGoal = (matchId: string) => {
    setMatches(prev => prev.map(m => {
      if (m.id !== matchId || m.golesList.length === 0) return m;
      const last = m.golesList[m.golesList.length - 1];
      const g1 = last.equipoId === m.equipo1Id ? Math.max(0, m.golesEquipo1 - 1) : m.golesEquipo1;
      const g2 = last.equipoId === m.equipo2Id ? Math.max(0, m.golesEquipo2 - 1) : m.golesEquipo2;

      const updated = {
        ...m,
        golesEquipo1: g1,
        golesEquipo2: g2,
        golesList: m.golesList.slice(0, -1)
      };

      if (isSupabaseConfigured) {
        SupabaseService.saveMatch(updated);
        SupabaseService.removeGoal(last.id);
      }

      return updated;
    }));
  };

  const finishMatch = () => {
    if (!currentMatch) return;

    let winner: TeamId | 'EMPATE' = 'EMPATE';
    if (currentMatch.golesEquipo1 > currentMatch.golesEquipo2) winner = currentMatch.equipo1Id;
    else if (currentMatch.golesEquipo2 > currentMatch.golesEquipo1) winner = currentMatch.equipo2Id;

    const finishedMatch: Partido = {
      ...currentMatch,
      estado: 'FINALIZADO',
      ganadorEquipoId: winner
    };

    if (isSupabaseConfigured) {
      SupabaseService.saveMatch(finishedMatch);
    }

    if (currentMatch.ordenPartido >= 6) {
      const updatedMatches = matches.map((m, idx) => idx === currentMatchIndex ? finishedMatch : m);
      setMatches(updatedMatches);
      closeDate();
      return;
    }

    const decision = TriangularRuleEngine.calculateNextMatch(finishedMatch, consecutiveMatches);
    setLastDecisionInfo(decision);

    const newConsecutive: Record<TeamId, number> = {
      negro: 0,
      blanco: 0,
      pechera: 0,
    };
    newConsecutive[decision.nextEquipo1Id] = (decision.nextEquipo1Id === finishedMatch.equipo1Id || decision.nextEquipo1Id === finishedMatch.equipo2Id)
      ? (consecutiveMatches[decision.nextEquipo1Id] || 0) + 1 : 1;
    newConsecutive[decision.nextEquipo2Id] = (decision.nextEquipo2Id === finishedMatch.equipo1Id || decision.nextEquipo2Id === finishedMatch.equipo2Id)
      ? (consecutiveMatches[decision.nextEquipo2Id] || 0) + 1 : 1;

    setConsecutiveMatches(newConsecutive);

    const nextMatch: Partido = {
      id: `m-${Date.now()}-${matches.length + 1}`,
      fechaId: currentFecha.id,
      ordenPartido: matches.length + 1,
      equipo1Id: decision.nextEquipo1Id,
      equipo2Id: decision.nextEquipo2Id,
      golesEquipo1: 0,
      golesEquipo2: 0,
      estado: 'EN_JUEGO',
      equipoEnEsperaId: decision.nextWaitingTeamId,
      golesList: []
    };

    if (isSupabaseConfigured) {
      SupabaseService.saveMatch(nextMatch);
    }

    const updatedMatches = matches.map((m, idx) => idx === currentMatchIndex ? finishedMatch : m);
    setMatches([...updatedMatches, nextMatch]);
    setCurrentMatchIndex(updatedMatches.length);
  };

  const closeDate = async () => {
    const summary = TriangularRuleEngine.closeDate(
      currentFecha.id,
      currentFecha.numeroFecha,
      `Fecha #${currentFecha.numeroFecha} - ${currentFecha.fechaFormateada}`,
      matches,
      players
    );

    setAllSummaries(prev => [summary, ...prev.filter(s => s.fechaId !== summary.fechaId)]);
    setSelectedSummaryFechaId(summary.fechaId);
    setCurrentFecha(f => ({ ...f, estado: 'FINALIZADA', equipoCampeonId: summary.campeon.equipoId }));

    if (isSupabaseConfigured) {
      await SupabaseService.closeDate(currentFecha.id, summary.campeon.equipoId);
      // Refrescar rankings desde la vista SQL
      const freshRank = await SupabaseService.getGlobalRanking();
      if (freshRank) setDbRankings(freshRank);
    }

    confetti({
      particleCount: 180,
      spread: 100,
      origin: { y: 0.4 }
    });

    setCurrentView('summary');
  };

  const resetDataToDefaults = () => {
    refreshData();
    alert('Datos recargados desde Supabase.');
  };

  return (
    <TournamentContext.Provider
      value={{
        currentView,
        setCurrentView,
        isLoading,
        isBackendConnected: isSupabaseConfigured,
        players,
        teams,
        currentFecha,
        availableSaturdays,
        selectedSaturday,
        setSelectedSaturday,
        lineups,
        confirmedPlayerIds,
        isUserConfirmed,
        toggleUserConfirmation,
        createPlayer,
        assignPlayerToTeam,
        removePlayerFromTeam,
        autoAssignTeams,
        clearTeams,
        matches,
        currentMatchIndex,
        currentMatch,
        consecutiveMatches,
        lastDecisionInfo,
        startLiveTournament,
        recordGoal,
        removeLastGoal,
        finishMatch,
        allSummaries,
        selectedSummaryFechaId,
        setSelectedSummaryFechaId,
        currentSelectedSummary,
        closeDate,
        globalRankings,
        resetDataToDefaults,
        refreshData
      }}
    >
      {children}
    </TournamentContext.Provider>
  );
};

export const useTournament = () => {
  const context = useContext(TournamentContext);
  if (!context) throw new Error('useTournament must be used within a TournamentProvider');
  return context;
};
