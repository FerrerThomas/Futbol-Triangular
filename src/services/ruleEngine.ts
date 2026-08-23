import type { TeamId, Partido, Jugador, TablaPosicionesFecha, ResumenFechaResult } from '../types';

export interface NextMatchDecision {
  nextMatchNumber: number;
  nextEquipo1Id: TeamId;
  nextEquipo2Id: TeamId;
  nextWaitingTeamId: TeamId;
  reason: string;
  isPhysicalLimitTriggered: boolean;
  isLastMatch: boolean;
}

export class TriangularRuleEngine {
  public static TOTAL_MATCHES_PER_DATE = 6;

  /**
   * Calcula el siguiente partido (del 1 al 6) según las reglas oficiales del triangular:
   * - Partido 1 -> Partido 2: El PERDEDOR del P1 se queda en cancha y enfrenta al que esperaba. El ganador descansa.
   * - Partido 2 -> Partido 3: El equipo que jugó P1 y P2 sale por límite físico (2 seguidos). Entra el que descansó en P2.
   * - Partidos 4, 5, 6: Siguen la rotación continua con descanso obligatorio al cumplir 2 partidos seguidos.
   */
  public static calculateNextMatch(
    finishedMatch: Partido,
    consecutiveMatchesMap: Record<TeamId, number>
  ): NextMatchDecision {
    const nextOrder = finishedMatch.ordenPartido + 1;

    const { equipo1Id, equipo2Id, golesEquipo1, golesEquipo2, equipoEnEsperaId } = finishedMatch;

    let winnerId: TeamId | 'EMPATE' = 'EMPATE';
    let loserId: TeamId | 'EMPATE' = 'EMPATE';

    if (golesEquipo1 > golesEquipo2) {
      winnerId = equipo1Id;
      loserId = equipo2Id;
    } else if (golesEquipo2 > golesEquipo1) {
      winnerId = equipo2Id;
      loserId = equipo1Id;
    }

    const updatedConsecutive: Record<TeamId, number> = {
      negro: consecutiveMatchesMap.negro || 0,
      blanco: consecutiveMatchesMap.blanco || 0,
      pechera: consecutiveMatchesMap.pechera || 0,
    };

    // REGLA ESPECÍFICA DE PARTIDO 1 -> PARTIDO 2:
    // "En el primer partido el perdedor se queda en cancha y juega contra el que estaba esperando"
    if (finishedMatch.ordenPartido === 1) {
      let teamStaying: TeamId;
      let teamResting: TeamId;

      if (loserId !== 'EMPATE' && winnerId !== 'EMPATE') {
        teamStaying = loserId;   // El perdedor se queda
        teamResting = winnerId; // El ganador sale a descansar
      } else {
        // En caso de empate en P1, se queda equipo 2 y descansa equipo 1
        teamStaying = equipo2Id;
        teamResting = equipo1Id;
      }

      return {
        nextMatchNumber: nextOrder,
        nextEquipo1Id: teamStaying,
        nextEquipo2Id: equipoEnEsperaId,
        nextWaitingTeamId: teamResting,
        reason: `Regla P1: El perdedor (${this.getTeamName(teamStaying)}) se queda en cancha vs ${this.getTeamName(equipoEnEsperaId)}. ${this.getTeamName(teamResting)} descansa.`,
        isPhysicalLimitTriggered: false,
        isLastMatch: nextOrder > this.TOTAL_MATCHES_PER_DATE
      };
    }

    // REGLA DEL PARTIDO 2 EN ADELANTE:
    // El equipo que acaba de completar su 2do partido consecutivo sale obligatoriamente a descansar.
    const countE1 = (updatedConsecutive[equipo1Id] || 0) + 1;
    const countE2 = (updatedConsecutive[equipo2Id] || 0) + 1;

    let restingTeam: TeamId;
    let stayingTeam: TeamId;

    if (countE1 >= 2) {
      restingTeam = equipo1Id;
      stayingTeam = equipo2Id;
    } else if (countE2 >= 2) {
      restingTeam = equipo2Id;
      stayingTeam = equipo1Id;
    } else {
      // Si ninguno llegó a 2 (caso general de rotación)
      if (loserId !== 'EMPATE') {
        restingTeam = loserId;
        stayingTeam = winnerId as TeamId;
      } else {
        restingTeam = equipo2Id;
        stayingTeam = equipo1Id;
      }
    }

    return {
      nextMatchNumber: nextOrder,
      nextEquipo1Id: stayingTeam,
      nextEquipo2Id: equipoEnEsperaId,
      nextWaitingTeamId: restingTeam,
      reason: `Rotación Partido #${nextOrder}: ${this.getTeamName(restingTeam)} cumplió su límite de 2 partidos y descansa. Ingresan ${this.getTeamName(stayingTeam)} vs ${this.getTeamName(equipoEnEsperaId)}.`,
      isPhysicalLimitTriggered: countE1 >= 2 || countE2 >= 2,
      isLastMatch: nextOrder > this.TOTAL_MATCHES_PER_DATE
    };
  }

  /**
   * Calcula la tabla de posiciones acumulada de los 6 partidos de la fecha.
   */
  public static calculateDateStandings(matches: Partido[]): TablaPosicionesFecha[] {
    const teams: TeamId[] = ['negro', 'blanco', 'pechera'];

    const standings: Record<TeamId, TablaPosicionesFecha> = {
      negro: {
        equipoId: 'negro',
        equipoNombre: 'EQ NEGRO',
        puntos: 0,
        jugados: 0,
        ganados: 0,
        empatados: 0,
        perdidos: 0,
        golesFavor: 0,
        golesContra: 0,
        diferenciaGol: 0,
        posicion: 1
      },
      blanco: {
        equipoId: 'blanco',
        equipoNombre: 'EQ BLANCO',
        puntos: 0,
        jugados: 0,
        ganados: 0,
        empatados: 0,
        perdidos: 0,
        golesFavor: 0,
        golesContra: 0,
        diferenciaGol: 0,
        posicion: 2
      },
      pechera: {
        equipoId: 'pechera',
        equipoNombre: 'EQ PECHERA',
        puntos: 0,
        jugados: 0,
        ganados: 0,
        empatados: 0,
        perdidos: 0,
        golesFavor: 0,
        golesContra: 0,
        diferenciaGol: 0,
        posicion: 3
      }
    };

    const completedMatches = matches.filter(m => m.estado === 'FINALIZADO');

    for (const match of completedMatches) {
      const { equipo1Id, equipo2Id, golesEquipo1, golesEquipo2 } = match;

      standings[equipo1Id].jugados += 1;
      standings[equipo2Id].jugados += 1;

      standings[equipo1Id].golesFavor += golesEquipo1;
      standings[equipo1Id].golesContra += golesEquipo2;

      standings[equipo2Id].golesFavor += golesEquipo2;
      standings[equipo2Id].golesContra += golesEquipo1;

      if (golesEquipo1 > golesEquipo2) {
        standings[equipo1Id].puntos += 3;
        standings[equipo1Id].ganados += 1;
        standings[equipo2Id].perdidos += 1;
      } else if (golesEquipo2 > golesEquipo1) {
        standings[equipo2Id].puntos += 3;
        standings[equipo2Id].ganados += 1;
        standings[equipo1Id].perdidos += 1;
      } else {
        standings[equipo1Id].puntos += 1;
        standings[equipo1Id].empatados += 1;
        standings[equipo2Id].puntos += 1;
        standings[equipo2Id].empatados += 1;
      }
    }

    teams.forEach(t => {
      standings[t].diferenciaGol = standings[t].golesFavor - standings[t].golesContra;
    });

    const sorted = Object.values(standings).sort((a, b) => {
      if (b.puntos !== a.puntos) return b.puntos - a.puntos;
      if (b.diferenciaGol !== a.diferenciaGol) return b.diferenciaGol - a.diferenciaGol;
      return b.golesFavor - a.golesFavor;
    });

    return sorted.map((item, index) => ({
      ...item,
      posicion: index + 1
    }));
  }

  /**
   * Cierre y consolidación de la fecha tras completar los 6 partidos.
   */
  public static closeDate(
    fechaId: string,
    numeroFecha: number,
    fechaTexto: string,
    matches: Partido[],
    players: Jugador[]
  ): ResumenFechaResult {
    const standings = this.calculateDateStandings(matches);

    const playerGoalsMap: Record<string, number> = {};
    for (const match of matches.filter(m => m.estado === 'FINALIZADO')) {
      for (const goal of match.golesList) {
        playerGoalsMap[goal.jugadorId] = (playerGoalsMap[goal.jugadorId] || 0) + 1;
      }
    }

    let pichichiId = '';
    let maxGoals = 0;

    for (const [pId, goals] of Object.entries(playerGoalsMap)) {
      if (goals > maxGoals) {
        maxGoals = goals;
        pichichiId = pId;
      }
    }

    let pichichiPlayer = players.find(p => p.id === pichichiId);
    if (!pichichiPlayer && players.length > 0) {
      pichichiPlayer = players[0];
      maxGoals = 0;
    }

    return {
      fechaId,
      numeroFecha,
      fechaTexto,
      campeon: standings[0],
      subcampeon: standings[1],
      tercero: standings[2],
      partidosDisputados: matches.filter(m => m.estado === 'FINALIZADO'),
      pichichi: {
        jugadorId: pichichiPlayer ? pichichiPlayer.id : 'default',
        nombre: pichichiPlayer ? pichichiPlayer.nombre : 'L. Messi',
        golesHoy: maxGoals,
        avatarUrl: pichichiPlayer?.avatarUrl || '/images/pichichi.jpg'
      }
    };
  }

  public static getTeamName(teamId: TeamId): string {
    switch (teamId) {
      case 'negro': return 'Team Negro';
      case 'blanco': return 'Team Blanco';
      case 'pechera': return 'Team Pechera';
    }
  }
}
