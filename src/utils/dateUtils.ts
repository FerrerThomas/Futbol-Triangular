export interface SaturdayOption {
  day: string;
  date: string;
  fullDate: string;
  isoDate: string;
  active?: boolean;
}

const MONTH_NAMES_SHORT = [
  'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
  'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
];

/**
 * Calcula dinámicamente los próximos sábados a partir del calendario actual
 */
export function getUpcomingSaturdays(count = 5): SaturdayOption[] {
  const saturdays: SaturdayOption[] = [];
  const now = new Date();

  // 0 = Domingo, 1 = Lunes, ..., 6 = Sábado
  const dayOfWeek = now.getDay();
  let daysUntilSaturday = (6 - dayOfWeek + 7) % 7;

  // Si hoy es sábado, lo tomamos como el primer sábado disponible
  if (daysUntilSaturday === 0 && now.getHours() >= 23) {
    daysUntilSaturday = 7; // Si ya terminó el día, pasar al siguiente
  }

  const baseSaturday = new Date(now);
  baseSaturday.setDate(now.getDate() + daysUntilSaturday);

  for (let i = 0; i < count; i++) {
    const sat = new Date(baseSaturday);
    sat.setDate(baseSaturday.getDate() + i * 7);

    const dayNum = String(sat.getDate()).padStart(2, '0');
    const month = MONTH_NAMES_SHORT[sat.getMonth()];
    const year = sat.getFullYear();

    const isoDate = sat.toISOString().split('T')[0];
    const fullDate = `${dayNum} ${month} ${year}`;

    saturdays.push({
      day: 'SÁB',
      date: dayNum,
      fullDate,
      isoDate,
      active: i === 0,
    });
  }

  return saturdays;
}
