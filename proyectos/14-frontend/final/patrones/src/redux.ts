import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { totalDe, type Linea, type Plato } from './carrito';

// #region redux
const carritoSlice = createSlice({
  name: 'carrito',
  initialState: { lineas: [] as Linea[] },
  reducers: {
    agregar(estado, accion: PayloadAction<Plato>) {
      if (!accion.payload.disponible) return;
      const l = estado.lineas.find((x) => x.plato.id === accion.payload.id);
      if (l) l.cantidad++; else estado.lineas.push({ plato: accion.payload, cantidad: 1 });   // Immer: parece mutar, no muta
    },
  },
});
export const { agregar } = carritoSlice.actions;
export const reductor = carritoSlice.reducer;
export const crearStore = () => configureStore({ reducer: { carrito: reductor } });
type Estado = ReturnType<ReturnType<typeof crearStore>['getState']>;
/** El total no se guarda: se deduce. */
export const selectTotal = (s: Estado) => totalDe(s.carrito.lineas);
// #endregion redux
