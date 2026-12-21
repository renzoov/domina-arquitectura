// #region mapas
/** Conformista: Reparto usa el modelo del servicio de mapas tal como viene, sin traducirlo. */
export interface Route { distance_meters: number; duration_seconds: number }
export interface Mapas { route(from: { lat: number; lng: number }, to: { lat: number; lng: number }): Promise<Route> }

/** Para desarrollar: distancia aproximada, a 25 km/h. */
export const mapasSimulados: Mapas = {
  async route(from, to) {
    const metros = Math.hypot(to.lat - from.lat, to.lng - from.lng) * 111_000;
    return { distance_meters: Math.round(metros), duration_seconds: Math.round(metros / (25 / 3.6)) };
  },
};
// #endregion mapas
