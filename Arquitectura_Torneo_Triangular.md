# Arquitectura del Sistema: Torneo Triangular

Documento de diseño técnico y especificación de requerimientos para la plataforma de gestión de torneos de fútbol en formato triangular dinámico. El diseño está orientado a una implementación modular utilizando tecnologías del ecosistema .NET (C#, Entity Framework Core, SQL Server).

## 1. Modelo de Base de Datos Relacional

El esquema está diseñado para soportar la rotación de jugadores entre equipos en cada fecha, manteniendo la integridad referencial y permitiendo la extracción eficiente de estadísticas individuales.

| Entidad | Descripción | Campos Clave |
| :--- | :--- | :--- |
| **Jugadores** | Padrón total de participantes del torneo. | `Id`, `Nombre`, `Apodo`, `Activo` |
| **Equipos** | Los 3 equipos fijos (Team Negro, Team Blanco, Team Pechera). | `Id`, `Nombre`, `ColorHexadecimal` |
| **Fechas** | Cada jornada disputada. | `Id`, `NumeroFecha`, `FechaCalendario`, `Estado`, `EquipoCampeonId` |
| **Alineaciones** | Tabla intermedia que vincula a un jugador con un equipo en una fecha específica. | `FechaId`, `EquipoId`, `JugadorId` |
| **Partidos** | Cada encuentro de la fecha. | `Id`, `FechaId`, `Equipo1_Id`, `Equipo2_Id`, `OrdenPartido` |
| **Goles** | Registro granular de cada anotación. Almacenarlo individualmente es fundamental para calcular luego estadísticas y diferencias de gol. | `Id`, `PartidoId`, `JugadorId` |

## 2. Motor de Reglas del Triangular

La lógica que define qué equipos se enfrentan en cada partido debe ser manejada por un *Command Handler* o servicio específico de dominio (ej. `ITriangularRuleEngine`) que evalúe el historial de la fecha en curso para aplicar las reglas de rotación.

*   **Paso 1: El Arranque**
    Dos equipos iniciales ingresan al campo para el Partido 1. El tercer equipo queda registrado en estado de *Esperando*.
*   **Paso 2: Rotación Normal**
    El equipo perdedor del partido anterior abandona el campo y pasa a estado *Esperando*. El equipo que se encontraba esperando ingresa para enfrentar al ganador.
*   **Paso 3: Regla del Límite Físico (2 Partidos)**
    El sistema verifica el historial inmediato. Si el equipo ganador del partido anterior acaba de completar su segundo partido consecutivo en cancha, es obligado a salir (pasa a *Esperando*). Ingresan los otros dos equipos restantes.

## 3. Lógica de Negocio: Cierre de Fecha

Algoritmo a ejecutar una vez finalizados todos los partidos de la jornada para consolidar los datos, calcular posiciones finales y coronar al campeón.

1.  **Cálculo de Puntos:** Se consolidan los goles de la tabla `Goles` por partido para determinar el resultado del mismo. Se otorgan 3 puntos por victoria, 1 por empate y 0 por derrota a cada equipo en esa jornada específica.
2.  **Aplicación de Desempates:** En caso de igualdad de puntos en la tabla de la fecha, el sistema calcula la Diferencia de Gol (Goles a Favor - Goles en Contra). Si persiste el empate, se define por mayor cantidad de Goles a Favor.
3.  **Coronación:** El equipo ganador del día se guarda en `EquipoCampeonId` de la entidad `Fechas`. De manera automática, debido al modelo relacional a través de la tabla `Alineaciones`, los 5 jugadores asignados a ese equipo se acreditan una "Fecha Campeón".
4.  **Goleador de la Fecha:** Se agrupan los registros de `Goles` de la fecha actual por `JugadorId`. El jugador que posea el `Count` más alto se consagra como goleador de la jornada.

## 4. Sistema de Ranking Global (Estadísticas Individuales)

El tablero principal (Dashboard) cruza el historial acumulado de fechas y goles para exponer el rendimiento individual a lo largo de todo el torneo. Este ranking dinámico fomenta la competitividad de todos los participantes sin importar las rotaciones de equipo.

> **Criterio de ordenamiento principal (ORDER BY):** Cantidad de "Fechas Campeón" acumuladas.
> **Criterio de desempate (THEN BY):** Cantidad de "Goles Totales" anotados en el torneo.

| Posición | Jugador | Fechas Campeón 🏆 | Goles Totales ⚽ |
| :---: | :--- | :---: | :---: |
| 1 | (Jugador Ejemplo 1) | 4 | 12 |
| 2 | (Jugador Ejemplo 2) | 4 | 8 |
| 3 | (Jugador Ejemplo 3) | 2 | 15 |
| 4 | (Jugador Ejemplo 4) | 1 | 5 |
