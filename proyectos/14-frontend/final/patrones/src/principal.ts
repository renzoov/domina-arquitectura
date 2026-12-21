import { enDolares, PIZZA, SOPA, type Plato } from './carrito';
import { crearDespachador, crearStoreDelCarrito } from './flux';
import { Carrito, ControladorCarrito, VistaCarrito } from './mvc';
import { PresentadorCarrito } from './mvp';
import { crearVistaModelo, enlazar } from './mvvm';
import { agregar, crearStore, selectTotal } from './redux';

const raiz = document.getElementById('raiz')!;
raiz.innerHTML = '<h1>El mismo carrito, cinco veces</h1>';
function seccion(titulo: string) {
  const s = document.createElement('section');
  s.innerHTML = '<h2></h2><button>Agregar pizza</button> <button>Agregar sopa</button> <strong>US$ 0.00</strong> <em role="status"></em>';
  s.querySelector('h2')!.textContent = titulo;
  raiz.append(s);
  const [pizza, sopa] = s.querySelectorAll('button'), total = s.querySelector('strong')!, error = s.querySelector('em')!;
  return { total, error, alPedir: (f: (p: Plato) => void) => { pizza!.onclick = () => f(PIZZA); sopa!.onclick = () => f(SOPA); } };
}

const mvc = seccion('MVC'), modelo = new Carrito(), controlador = new ControladorCarrito(modelo);
new VistaCarrito(modelo, mvc.total);
mvc.alPedir((p) => controlador.alAgregar(p));

const mvp = seccion('MVP'), presentador = new PresentadorCarrito({ mostrarTotal: (t) => { mvp.total.textContent = t; }, mostrarError: (t) => { mvp.error.textContent = t; } }, new Carrito());
mvp.alPedir((p) => presentador.alAgregar(p));

const mvvm = seccion('MVVM'), vm = crearVistaModelo();
enlazar(() => { mvvm.total.textContent = vm.total; });
enlazar(() => { mvvm.error.textContent = vm.error; });
mvvm.alPedir((p) => vm.agregar(p));

const flux = seccion('Flux'), despachador = crearDespachador(), carrito = crearStoreDelCarrito(despachador);
carrito.alCambiar(() => { flux.total.textContent = enDolares(carrito.total()); });
flux.alPedir((plato) => despachador.despachar({ tipo: 'carrito/agregar', plato }));

const redux = seccion('Redux'), store = crearStore();
store.subscribe(() => { redux.total.textContent = enDolares(selectTotal(store.getState())); });
redux.alPedir((p) => store.dispatch(agregar(p)));
