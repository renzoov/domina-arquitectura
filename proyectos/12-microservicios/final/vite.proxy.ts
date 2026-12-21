// #region proxy
/** En desarrollo, Vite hace de puerta de entrada: mira la ruta y elige el servicio. Con API_URL, todo va a esa dirección. */
export const proxy = process.env.API_URL ? { '/api': process.env.API_URL } : {
  '/api/pagos': 'http://localhost:3001',
  '/api/reparto': 'http://localhost:3002',
  '/api/soporte': 'http://localhost:3004',
  '/api': 'http://localhost:3000',                       // lo que no salió del monolito
};
// #endregion proxy
