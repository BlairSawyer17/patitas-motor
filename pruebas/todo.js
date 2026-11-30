// Pruebas finales de Patitas v1.0.  Se ejecuta con:  node pruebas/todo.js
// Cada prueba muestra OK o FALLA. Si alguna falla, el programa termina con código 1.
const assert = require('assert');
const Nodo = require('../src/estructuras/Nodo');
const ListaEnlazada = require('../src/estructuras/ListaEnlazada');
const Cola = require('../src/estructuras/Cola');
const Pila = require('../src/estructuras/Pila');
const RegistroClinico = require('../src/dominio/RegistroClinico');
const Recepcion = require('../src/dominio/Recepcion');
const Editor = require('../src/dominio/Editor');
const cat = require('../src/dominio/catalogo');
const { cargarRegistro } = require('../src/reporte');
const sim = require('../src/simulacion');

let ok = 0, fallas = 0;
function grupo(titulo) { console.log(`\n${titulo}`); }
function prueba(nombre, fn) {
  try { fn(); console.log(`  OK     ${nombre}`); ok++; }
  catch (e) { console.log(`  FALLA  ${nombre}\n         → ${String(e.message).split('\n')[0]}`); fallas++; }
}
// silencia console.log mientras corre fn y devuelve lo que se habría impreso
function capturar(fn) {
  const original = console.log, lineas = [];
  console.log = (x) => lineas.push(x);
  try { fn(); } finally { console.log = original; }
  return lineas;
}
const at = (motivo, costo = 0) => ({ fecha: '01/01', motivo, veterinario: 'Dra. Ríos', costo });
const motivos = (lista) => lista.aArreglo().map((a) => a.motivo);

grupo('Nodo');
prueba('[normal] guarda su dato y nace sin siguiente', () => {
  const n = new Nodo({ x: 1 });
  assert.deepStrictEqual(n.dato, { x: 1 }); assert.strictEqual(n.siguiente, null);
});
prueba('[borde] conserva datos "vacíos" (0) y enlazar/cortar la cadena funciona', () => {
  const a = new Nodo(0), b = new Nodo(1);
  assert.strictEqual(a.dato, 0);
  a.siguiente = b; assert.strictEqual(a.siguiente, b);
  a.siguiente = null; assert.strictEqual(a.siguiente, null);
});

grupo('ListaEnlazada');
prueba('[normal] agregar al final y al inicio mantiene el orden, cabeza, cola y tamaño', () => {
  const l = new ListaEnlazada();
  l.agregarAlFinal('B'); l.agregarAlFinal('C'); l.agregarAlInicio('A');
  assert.deepStrictEqual(l.aArreglo(), ['A', 'B', 'C']);
  assert.strictEqual(l.cabeza.dato, 'A'); assert.strictEqual(l.cola.dato, 'C'); assert.strictEqual(l.tamanio, 3);
});
prueba('[borde] primer elemento: cabeza y cola son el mismo nodo', () => {
  const l = new ListaEnlazada(); l.agregarAlFinal('A');
  assert.strictEqual(l.cabeza, l.cola); assert.strictEqual(l.cola.siguiente, null);
});
prueba('[normal] buscar, insertar después de y eliminar en el medio', () => {
  const l = new ListaEnlazada(); ['A', 'C'].forEach((x) => l.agregarAlFinal(x));
  assert.strictEqual(l.insertarDespuesDe((d) => d === 'A', 'B'), true);
  assert.deepStrictEqual(l.aArreglo(), ['A', 'B', 'C']);
  assert.strictEqual(l.buscar((d) => d === 'B'), 'B');
  assert.strictEqual(l.eliminar((d) => d === 'B'), 'B');
  assert.deepStrictEqual(l.aArreglo(), ['A', 'C']);
});
prueba('[borde] eliminar en lista vacía y algo inexistente devuelve null sin cambiar nada', () => {
  const vacia = new ListaEnlazada();
  assert.strictEqual(vacia.eliminar(() => true), null);
  const l = new ListaEnlazada(); l.agregarAlFinal('A');
  assert.strictEqual(l.eliminar((d) => d === 'Z'), null); assert.strictEqual(l.tamanio, 1);
});
prueba('[borde] eliminar el único nodo y la cola deja cabeza/cola válidas', () => {
  const l = new ListaEnlazada(); l.agregarAlFinal('A'); l.eliminar((d) => d === 'A');
  assert.strictEqual(l.cabeza, null); assert.strictEqual(l.cola, null); assert.strictEqual(l.tamanio, 0);
  ['A', 'B', 'C'].forEach((x) => l.agregarAlFinal(x)); l.eliminar((d) => d === 'C');
  assert.strictEqual(l.cola.dato, 'B'); assert.strictEqual(l.cola.siguiente, null);
});
prueba('[borde] insertar después de la cola actualiza la cola', () => {
  const l = new ListaEnlazada(); ['A', 'B'].forEach((x) => l.agregarAlFinal(x));
  l.insertarDespuesDe((d) => d === 'B', 'C');
  assert.strictEqual(l.cola.dato, 'C'); assert.deepStrictEqual(l.aArreglo(), ['A', 'B', 'C']);
});
prueba('[normal] versiones recursivas = iterativas con Lola, Toby y Mía', () => {
  const reg = cargarRegistro();
  for (const m of ['Lola', 'Toby', 'Mía']) {
    const h = reg.obtenerHistorial(m);
    assert.strictEqual(h.tamanioRecursivo(), h.obtenerTamanio());
    assert.strictEqual(h.costoTotalRecursivo(), reg.costoTotal(m));
    const c = (a) => a.costo > 100000;
    assert.strictEqual(h.buscarRecursivo(c), h.buscar(c));
  }
});
prueba('[normal] imprimirAlReves muestra el historial en orden inverso', () => {
  const h = cargarRegistro().obtenerHistorial('Lola');
  const lineas = capturar(() => h.imprimirAlReves((a) => a.motivo));
  assert.deepStrictEqual(lineas, ['Limpieza dental', 'Control de peso', 'Vacunación anual']);
});
prueba('[borde] versiones recursivas con lista vacía', () => {
  const v = new ListaEnlazada();
  assert.strictEqual(v.tamanioRecursivo(), 0); assert.strictEqual(v.costoTotalRecursivo(), 0);
  assert.strictEqual(v.buscarRecursivo(() => true), null);
  assert.deepStrictEqual(capturar(() => v.imprimirAlReves()), []);
});

grupo('Cola (FIFO)');
prueba('[normal] los turnos salen en el orden en que llegaron', () => {
  const c = new Cola(); ['Lola', 'Toby', 'Mía'].forEach((x) => c.encolar(x));
  assert.strictEqual(c.verFrente(), 'Lola'); assert.strictEqual(c.tamanio(), 3);
  assert.deepStrictEqual([c.desencolar(), c.desencolar(), c.desencolar()], ['Lola', 'Toby', 'Mía']);
});
prueba('[borde] desencolar una cola vacía devuelve null y deja frente/final en null', () => {
  const c = new Cola();
  assert.strictEqual(c.desencolar(), null);
  c.encolar('A'); c.desencolar();
  assert.strictEqual(c.frente, null); assert.strictEqual(c.final, null);
  assert.strictEqual(c.estaVacia(), true); assert.strictEqual(c.verFrente(), null);
  c.encolar('B'); assert.strictEqual(c.verFrente(), 'B');   // sigue funcionando
});

grupo('Pila (LIFO)');
prueba('[normal] el último en entrar es el primero en salir', () => {
  const p = new Pila(); [1, 2, 3].forEach((x) => p.apilar(x));
  assert.strictEqual(p.verTope(), 3); assert.strictEqual(p.tamanio(), 3);
  assert.deepStrictEqual([p.desapilar(), p.desapilar(), p.desapilar()], [3, 2, 1]);
});
prueba('[borde] desapilar y verTope en pila vacía devuelven null sin error', () => {
  const p = new Pila();
  assert.strictEqual(p.desapilar(), null); assert.strictEqual(p.verTope(), null);
  assert.strictEqual(p.estaVacia(), true); assert.strictEqual(p.tamanio(), 0);
});

grupo('RegistroClinico');
prueba('[normal] registra atenciones por mascota y calcula costo total y última vacunación', () => {
  const r = new RegistroClinico();
  r.registrarAtencion('Lola', at('Vacunación anual', 85000));
  r.registrarAtencion('Lola', at('Control', 40000));
  r.registrarAtencion('Lola', at('Vacunación anual', 90000));
  assert.deepStrictEqual(r.obtenerMascotas(), ['Lola']);
  assert.strictEqual(r.costoTotal('Lola'), 215000);
  assert.strictEqual(r.ultimaVacunacion('Lola').costo, 90000);   // la más reciente, no la primera
});
prueba('[borde] mascota inexistente: historial null, costo 0, sin vacunación', () => {
  const r = new RegistroClinico(); r.registrarAtencion('Mía', at('Esterilización', 280000));
  assert.strictEqual(r.obtenerHistorial('Fantasma'), null);
  assert.strictEqual(r.costoTotal('Fantasma'), 0);
  assert.strictEqual(r.ultimaVacunacion('Mía'), null);
});

grupo('Recepcion (dos colas con prioridad)');
prueba('[normal] urgencias primero; dentro de cada tipo, orden de llegada', () => {
  const r = new Recepcion();
  r.registrarLlegada({ mascota: 'G1', tipo: 'General' });
  r.registrarLlegada({ mascota: 'U1', tipo: 'Urgencia' });
  r.registrarLlegada({ mascota: 'G2', tipo: 'General' });
  r.registrarLlegada({ mascota: 'U2', tipo: 'Urgencia' });
  const salida = []; for (let t; (t = r.llamarSiguiente()) !== null;) salida.push(t.mascota);
  assert.deepStrictEqual(salida, ['U1', 'U2', 'G1', 'G2']);
});
prueba('[borde] llamar con la sala vacía devuelve null; un tipo desconocido lanza error', () => {
  const r = new Recepcion();
  assert.strictEqual(r.llamarSiguiente(), null);
  assert.deepStrictEqual(capturar(() => assert.strictEqual(sim.llamarConSeguridad(r), null)).length, 1);
  assert.throws(() => r.registrarLlegada({ mascota: 'X', tipo: 'Otro' }));
});

grupo('Editor (deshacer y rehacer con dos pilas)');
prueba('[normal] deshacer revierte y rehacer vuelve a aplicar, en la posición exacta', () => {
  const reg = new RegistroClinico(), ed = new Editor(reg);
  const [A, B] = [at('A'), at('B')];
  ed.agregar('Lola', A); ed.agregar('Lola', B);
  ed.eliminar('Lola', (a) => a === A);
  assert.deepStrictEqual(motivos(reg.obtenerHistorial('Lola')), ['B']);
  ed.deshacer(); assert.deepStrictEqual(motivos(reg.obtenerHistorial('Lola')), ['A', 'B']);
  ed.deshacer(); assert.deepStrictEqual(motivos(reg.obtenerHistorial('Lola')), ['A']);
  ed.rehacer();  assert.deepStrictEqual(motivos(reg.obtenerHistorial('Lola')), ['A', 'B']);
});
prueba('[borde] una acción nueva vacía rehacer; deshacer/rehacer con pilas vacías no fallan', () => {
  const reg = new RegistroClinico(), ed = new Editor(reg);
  assert.strictEqual(ed.deshacer(), null); assert.strictEqual(ed.rehacer(), null);
  ed.agregar('Lola', at('A')); ed.agregar('Lola', at('B')); ed.deshacer();
  ed.agregar('Lola', at('C'));
  assert.strictEqual(ed.rehacer(), null);
  assert.deepStrictEqual(motivos(reg.obtenerHistorial('Lola')), ['A', 'C']);
});
prueba('[borde] eliminar algo inexistente no registra ninguna acción', () => {
  const ed = new Editor(new RegistroClinico()); ed.agregar('Lola', at('A'));
  assert.strictEqual(ed.eliminar('Lola', (a) => a.motivo === 'Z'), null);
  assert.strictEqual(ed.eliminar('Fantasma', () => true), null);
  assert.strictEqual(ed.pilaDeshacer.tamanio(), 1);
});

grupo('Catálogo (funciones recursivas)');
prueba('[normal] cuenta, profundidad, ruta, paquete y rango con el catálogo actual', () => {
  const { catalogo } = cat;
  assert.strictEqual(cat.contarServicios(catalogo), 10);
  assert.strictEqual(cat.profundidad(catalogo), 4);
  assert.deepStrictEqual(cat.rutaDeServicio(catalogo, 'Gata'), ['Patitas', 'Cirugías', 'Esterilización', 'Gata']);
  assert.strictEqual(cat.precioPaquete(catalogo.subcategorias.find((c) => c.nombre === 'Cirugías')), 702000);
  assert.strictEqual(cat.serviciosEnRango(catalogo, 80000, 150000).length, 5);
});
prueba('[normal] listarCatalogo usa sangría según el nivel', () => {
  const lineas = capturar(() => cat.listarCatalogo(cat.catalogo));
  assert.strictEqual(lineas[0], 'Patitas');
  assert.strictEqual(lineas[1], '  Consultas');
  assert.ok(lineas.includes('      Oftalmología'));
});
prueba('[borde] servicio inexistente: null en búsqueda y ruta', () => {
  assert.strictEqual(cat.buscarServicio(cat.catalogo, 'Peluquería'), null);
  assert.strictEqual(cat.rutaDeServicio(cat.catalogo, 'Peluquería'), null);
});
prueba('[borde] categoría vacía: 0 servicios, profundidad 1, paquete $0, rango []', () => {
  const v = { nombre: 'Vacía', servicios: [], subcategorias: [] };
  assert.strictEqual(cat.contarServicios(v), 0); assert.strictEqual(cat.profundidad(v), 1);
  assert.strictEqual(cat.precioPaquete(v), 0); assert.deepStrictEqual(cat.serviciosEnRango(v, 0, 1e9), []);
});

grupo('Simulación (integración de todo el motor)');
prueba('[normal] orden de atención, esperas y promedios de la mañana del sábado', () => {
  const r = sim.simular(sim.llegadasSabado);
  assert.deepStrictEqual(r.atenciones.map((a) => a.mascota), ['Toby', 'Luna', 'Kira', 'Rocky', 'Max', 'Simón', 'Nala']);
  assert.deepStrictEqual(r.atenciones.map((a) => a.espera), [0, 10, 15, 0, 75, 80, 80]);
  assert.ok(Math.abs(r.promedioUrgencias - 25 / 3) < 1e-9); assert.strictEqual(r.promedioGenerales, 58.75);
});
prueba('[normal] las 7 atenciones quedan en su historial tras corregir el error con deshacer', () => {
  const reg = cargarRegistro(), ed = new Editor(reg);
  const r = sim.simular(sim.llegadasSabado, { editor: ed, errores: sim.ERRORES_RECEPCIONISTA });
  assert.strictEqual(r.incidentes.length, 1);
  assert.deepStrictEqual(sim.verificarHistoriales(r, reg), { correctas: 7, total: 7 });
  assert.strictEqual(reg.obtenerHistorial('Luna').tamanio, 1);
});
prueba('[borde] sin llegadas la simulación no falla; con huecos el consultorio espera', () => {
  assert.strictEqual(sim.simular([]).atenciones.length, 0);
  const r = sim.simular([{ mascota: 'A', tipo: 'General', horaLlegada: 600, motivo: 'x' },
                         { mascota: 'B', tipo: 'Urgencia', horaLlegada: 700, motivo: 'x' }]);
  assert.deepStrictEqual(r.atenciones.map((a) => a.espera), [0, 0]);
});

console.log(`\n${'-'.repeat(48)}\nResultado: ${ok} OK, ${fallas} FALLA`);
console.log(fallas === 0 ? 'TODO OK' : 'HAY PRUEBAS QUE FALLAN');
process.exitCode = fallas === 0 ? 0 : 1;