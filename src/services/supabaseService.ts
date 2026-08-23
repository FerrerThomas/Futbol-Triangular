import { supabase, isSupabaseConfigured } from './supabaseClient';
import type {
  Jugador,
  Alineacion,
  RankingJugador,
  TeamId,
  Fecha,
  Partido,
  ResumenFechaResult,
  Gol
} from '../types';
import { TriangularRuleEngine } from './ruleEngine';

export class SupabaseService {
  /**
   * Obtiene todos los jugadores activos desde Supabase
   */
  public static async getPlayers(): Promise<Jugador[] | null> {
    if (!isSupabaseConfigured || !supabase) return null;

    const { data, error } = await supabase
      .from('jugadores')
      .select('*')
      .eq('activo', true)
      .order('nombre', { ascending: true });

    if (error) {
      console.error('Error al obtener jugadores de Supabase:', error);
      return null;
    }

    return (data || []).map((row) => ({
      id: row.id,
      nombre: row.nombre,
      apodo: row.apodo || undefined,
      avatarUrl: row.avatar_url || undefined,
      activo: row.activo,
    }));
  }

  /**
   * Inserta un nuevo jugador y sube su foto al bucket de Storage si aplica
   */
  public static async createPlayer(playerData: {
    nombre: string;
    apodo?: string;
    avatarUrl?: string;
  }): Promise<Jugador | null> {
    if (!isSupabaseConfigured || !supabase) return null;

    let finalAvatarUrl = playerData.avatarUrl;

    // Si la imagen es Base64, subirla a Supabase Storage
    if (playerData.avatarUrl && playerData.avatarUrl.startsWith('data:image')) {
      try {
        const base64Data = playerData.avatarUrl.split(',')[1];
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'image/jpeg' });

        const fileName = `avatar-${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(fileName, blob, { contentType: 'image/jpeg' });

        if (!uploadError && uploadData) {
          const { data: publicUrlData } = supabase.storage
            .from('avatars')
            .getPublicUrl(fileName);
          finalAvatarUrl = publicUrlData.publicUrl;
        }
      } catch (err) {
        console.warn('No se pudo subir la imagen al Storage de Supabase, usando fallback:', err);
      }
    }

    const { data, error } = await supabase
      .from('jugadores')
      .insert({
        nombre: playerData.nombre,
        apodo: playerData.apodo || null,
        avatar_url: finalAvatarUrl || null,
        activo: true,
      })
      .select()
      .single();

    if (error || !data) {
      console.error('Error al crear jugador en Supabase:', error);
      return null;
    }

    return {
      id: data.id,
      nombre: data.nombre,
      apodo: data.apodo || undefined,
      avatarUrl: data.avatar_url || undefined,
      activo: data.activo,
    };
  }

  /**
   * Obtiene la próxima fecha activa o crea una si no existe
   */
  public static async getCurrentOrNextFecha(): Promise<Fecha | null> {
    if (!isSupabaseConfigured || !supabase) return null;

    const { data, error } = await supabase
      .from('fechas')
      .select('*')
      .neq('estado', 'FINALIZADA')
      .order('numero_fecha', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error('Error al obtener fecha actual de Supabase:', error);
      return null;
    }

    if (!data) return null;

    // Obtener cantidad de confirmados
    const { count } = await supabase
      .from('confirmaciones')
      .select('*', { count: 'exact', head: true })
      .eq('fecha_id', data.id);

    return {
      id: data.id,
      numeroFecha: data.numero_fecha,
      nombreTorneo: data.nombre_torneo,
      fechaCalendario: data.fecha_calendario,
      fechaFormateada: data.fecha_calendario,
      hora: data.hora,
      sede: data.sede,
      estado: data.estado,
      equipoCampeonId: data.equipo_campeon_id,
      confirmadosCount: count || 0,
      maxJugadores: data.max_jugadores,
      totalPartidosFecha: data.total_partidos,
    };
  }

  /**
   * Obtiene los IDs de los jugadores confirmados para una fecha
   */
  public static async getConfirmations(fechaId: string): Promise<string[] | null> {
    if (!isSupabaseConfigured || !supabase) return null;

    const { data, error } = await supabase
      .from('confirmaciones')
      .select('jugador_id')
      .eq('fecha_id', fechaId);

    if (error) {
      console.error('Error al obtener confirmaciones de Supabase:', error);
      return null;
    }

    return (data || []).map((c) => c.jugador_id);
  }

  /**
   * Registra o elimina la confirmación de un jugador
   */
  public static async toggleConfirmation(fechaId: string, jugadorId: string, isConfirmed: boolean): Promise<boolean> {
    if (!isSupabaseConfigured || !supabase) return false;

    if (isConfirmed) {
      const { error } = await supabase
        .from('confirmaciones')
        .insert({ fecha_id: fechaId, jugador_id: jugadorId });
      return !error;
    } else {
      const { error } = await supabase
        .from('confirmaciones')
        .delete()
        .eq('fecha_id', fechaId)
        .eq('jugador_id', jugadorId);
      return !error;
    }
  }

  /**
   * Obtiene las alineaciones de una fecha
   */
  public static async getLineups(fechaId: string): Promise<Alineacion[] | null> {
    if (!isSupabaseConfigured || !supabase) return null;

    const { data, error } = await supabase
      .from('alineaciones')
      .select('*')
      .eq('fecha_id', fechaId);

    if (error) {
      console.error('Error al obtener alineaciones de Supabase:', error);
      return null;
    }

    return (data || []).map((row) => ({
      fechaId: row.fecha_id,
      equipoId: row.equipo_id,
      jugadorId: row.jugador_id,
    }));
  }

  /**
   * Guarda o actualiza las alineaciones de una fecha
   */
  public static async saveLineups(fechaId: string, lineups: Alineacion[]): Promise<boolean> {
    if (!isSupabaseConfigured || !supabase) return false;

    await supabase.from('alineaciones').delete().eq('fecha_id', fechaId);

    if (lineups.length === 0) return true;

    const rows = lineups.map((l) => ({
      fecha_id: fechaId,
      equipo_id: l.equipoId,
      jugador_id: l.jugadorId,
    }));

    const { error } = await supabase.from('alineaciones').insert(rows);
    if (error) {
      console.error('Error al guardar alineaciones en Supabase:', error);
      return false;
    }

    return true;
  }

  /**
   * Obtiene los partidos y goles de una fecha
   */
  public static async getMatches(fechaId: string): Promise<Partido[] | null> {
    if (!isSupabaseConfigured || !supabase) return null;

    const { data: matchesData, error: matchesError } = await supabase
      .from('partidos')
      .select('*')
      .eq('fecha_id', fechaId)
      .order('orden_partido', { ascending: true });

    if (matchesError || !matchesData) {
      return null;
    }

    const { data: goalsData } = await supabase
      .from('goles')
      .select('*');

    const goalsByMatch: Record<string, Gol[]> = {};
    (goalsData || []).forEach((g) => {
      if (!goalsByMatch[g.partido_id]) goalsByMatch[g.partido_id] = [];
      goalsByMatch[g.partido_id].push({
        id: g.id,
        partidoId: g.partido_id,
        jugadorId: g.jugador_id,
        equipoId: g.equipo_id,
        minuto: g.minuto || undefined,
      });
    });

    return matchesData.map((m) => ({
      id: m.id,
      fechaId: m.fecha_id,
      ordenPartido: m.orden_partido,
      equipo1Id: m.equipo1_id,
      equipo2Id: m.equipo2_id,
      golesEquipo1: m.goles_equipo1,
      golesEquipo2: m.goles_equipo2,
      estado: m.estado,
      ganadorEquipoId: m.ganador_equipo_id || undefined,
      equipoEnEsperaId: m.equipo_en_espera_id,
      golesList: goalsByMatch[m.id] || [],
    }));
  }

  /**
   * Guarda o actualiza un partido en Supabase
   */
  public static async saveMatch(match: Partido): Promise<boolean> {
    if (!isSupabaseConfigured || !supabase) return false;

    const { error } = await supabase.from('partidos').upsert({
      id: match.id,
      fecha_id: match.fechaId,
      orden_partido: match.ordenPartido,
      equipo1_id: match.equipo1Id,
      equipo2_id: match.equipo2Id,
      goles_equipo1: match.golesEquipo1,
      goles_equipo2: match.golesEquipo2,
      estado: match.estado,
      ganador_equipo_id: match.ganadorEquipoId || null,
      equipo_en_espera_id: match.equipoEnEsperaId,
    });

    return !error;
  }

  /**
   * Registra un gol en la base de datos
   */
  public static async recordGoal(partidoId: string, equipoId: TeamId, jugadorId: string): Promise<string | null> {
    if (!isSupabaseConfigured || !supabase) return null;

    const { data, error } = await supabase
      .from('goles')
      .insert({
        partido_id: partidoId,
        equipo_id: equipoId,
        jugador_id: jugadorId,
      })
      .select('id')
      .single();

    if (error || !data) {
      console.error('Error al registrar gol en Supabase:', error);
      return null;
    }

    return data.id;
  }

  /**
   * Elimina el último gol de un partido
   */
  public static async removeGoal(goalId: string): Promise<boolean> {
    if (!isSupabaseConfigured || !supabase) return false;

    const { error } = await supabase.from('goles').delete().eq('id', goalId);
    return !error;
  }

  /**
   * Cierra una fecha en Supabase
   */
  public static async closeDate(fechaId: string, campeonEquipoId: TeamId): Promise<boolean> {
    if (!isSupabaseConfigured || !supabase) return false;

    const { error } = await supabase
      .from('fechas')
      .update({
        estado: 'FINALIZADA',
        equipo_campeon_id: campeonEquipoId,
      })
      .eq('id', fechaId);

    return !error;
  }

  /**
   * Obtiene el Ranking Global consultando la vista SQL de Supabase
   */
  public static async getGlobalRanking(): Promise<RankingJugador[] | null> {
    if (!isSupabaseConfigured || !supabase) return null;

    const { data, error } = await supabase
      .from('vista_ranking_global')
      .select('*')
      .order('fechas_campeon', { ascending: false })
      .order('goles_totales', { ascending: false });

    if (error) {
      console.error('Error al obtener ranking global de Supabase:', error);
      return null;
    }

    return (data || []).map((row, index) => ({
      jugadorId: row.jugador_id,
      nombre: row.nombre,
      apodo: row.apodo || undefined,
      avatarUrl: row.avatar_url || undefined,
      fechasCampeon: Number(row.fechas_campeon) || 0,
      golesTotales: Number(row.goles_totales) || 0,
      partidosJugados: Number(row.partidos_jugados) || 0,
      posicion: index + 1,
    }));
  }

  /**
   * Obtiene todos los resúmenes de fechas finalizadas desde Supabase
   */
  public static async getHistoricalSummaries(players: Jugador[]): Promise<ResumenFechaResult[] | null> {
    if (!isSupabaseConfigured || !supabase) return null;

    const { data: fechasData, error } = await supabase
      .from('fechas')
      .select('*')
      .eq('estado', 'FINALIZADA')
      .order('numero_fecha', { ascending: false });

    if (error || !fechasData || fechasData.length === 0) return null;

    const summaries: ResumenFechaResult[] = [];

    for (const f of fechasData) {
      const matches = await this.getMatches(f.id);
      if (matches && matches.length > 0) {
        const summary = TriangularRuleEngine.closeDate(
          f.id,
          f.numero_fecha,
          `Fecha #${f.numero_fecha} - ${f.fecha_calendario}`,
          matches,
          players
        );
        summaries.push(summary);
      }
    }

    return summaries.length > 0 ? summaries : null;
  }
}
