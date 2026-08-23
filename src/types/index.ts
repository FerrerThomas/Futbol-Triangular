// ==========================================
// MODELO DE DOMINIO - TORNEO TRIANGULAR
// ==========================================

export type TeamId = 'negro' | 'blanco' | 'pechera';

export interface Jugador {
  id: string;
  nombre: string;
  apodo?: string;
  activo: boolean;
  avatarUrl?: string;
}

export interface Equipo {
  id: TeamId;
  nombre: string;
  colorHex: string;
  theme: 'negro' | 'blanco' | 'pechera';
}

export type EstadoFecha = 'PROXIMA' | 'ARMANDO_EQUIPOS' | 'EN_CURSO' | 'FINALIZADA';

export interface Fecha {
  id: string;
  numeroFecha: number;
  nombreTorneo: string;
  fechaCalendario: string;
  fechaFormateada: string;
  hora: string;
  sede: string;
  estado: EstadoFecha;
  equipoCampeonId?: TeamId;
  confirmadosCount: number;
  maxJugadores: number; // 15
  totalPartidosFecha: number; // 6
}

export interface Alineacion {
  fechaId: string;
  equipoId: TeamId;
  jugadorId: string;
}

export type EstadoPartido = 'PENDIENTE' | 'EN_JUEGO' | 'FINALIZADO';

export interface Gol {
  id: string;
  partidoId: string;
  jugadorId: string;
  equipoId: TeamId;
  minuto?: number;
}

export interface Partido {
  id: string;
  fechaId: string;
  ordenPartido: number; // 1 al 6
  equipo1Id: TeamId;
  equipo2Id: TeamId;
  golesEquipo1: number;
  golesEquipo2: number;
  estado: EstadoPartido;
  ganadorEquipoId?: TeamId | 'EMPATE';
  equipoEnEsperaId: TeamId;
  golesList: Gol[];
}

export interface RankingJugador {
  jugadorId: string;
  nombre: string;
  apodo?: string;
  avatarUrl?: string;
  fechasCampeon: number;
  golesTotales: number;
  partidosJugados?: number;
  posicion: number;
}

export interface TablaPosicionesFecha {
  equipoId: TeamId;
  equipoNombre: string;
  puntos: number;
  jugados: number; // 4 al finalizar
  ganados: number;
  empatados: number;
  perdidos: number;
  golesFavor: number;
  golesContra: number;
  diferenciaGol: number;
  posicion: number;
}

export interface ResumenFechaResult {
  fechaId: string;
  numeroFecha: number;
  fechaTexto: string;
  campeon: TablaPosicionesFecha;
  subcampeon: TablaPosicionesFecha;
  tercero: TablaPosicionesFecha;
  partidosDisputados: Partido[];
  pichichi: {
    jugadorId: string;
    nombre: string;
    golesHoy: number;
    avatarUrl?: string;
  };
}

export type ViewType = 'home' | 'teams' | 'live' | 'summary';
