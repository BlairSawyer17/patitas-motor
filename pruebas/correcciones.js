const assert = require('assert');
const ListaEnlazada = require('../src/ListaEnlazada');
const { verificar } = require('./lista');

const porId = (id) => (d) => d.id === id;
const a = (id, motivo) => ({ id, motivo });

function listaDe(...ids) {
  const l = new ListaEnlazada();
  ids.forEach((id) => l.agregarAlFinal(a(id, `m${id}`)));
  return l;
}
const ids = (l) => l.aArreglo().map((d) => d.id);

// verifica por id (los datos son objetos)
const verificarIds = (nombre, lista, esperado) => verificar(nombre, lista, esperado, (d) => d.id);

console.log('Fase 2: casos borde de eliminar / insertar / buscar');

// 1. eliminar en lista vacía
let l = new ListaEnlazada();
assert.strictEqual(l.eliminar(porId(1)), null);
verificar('1. eliminar en lista vacía', l, []);

// 2. eliminar el único nodo
l = listaDe(1);
let borrado = l.eliminar(porId(1));
assert.strictEqual(borrado.id, 1);
assert.strictEqual(l.cabeza, null); assert.strictEqual(l.cola, null);
verificar('2. eliminar el único nodo', l, []);

// 3. eliminar la cabeza
l = listaDe(1, 2, 3);
borrado = l.eliminar(porId(1));
assert.strictEqual(borrado.id, 1);
assert.deepStrictEqual(ids(l), [2, 3]);
assert.strictEqual(l.cabeza.dato.id, 2); assert.strictEqual(l.cola.dato.id, 3);
verificarIds('3. eliminar la cabeza', l, [2, 3]);

// 4. eliminar la cola
l = listaDe(1, 2, 3);
borrado = l.eliminar(porId(3));
assert.strictEqual(borrado.id, 3);
assert.strictEqual(l.cola.dato.id, 2);
assert.strictEqual(l.cola.siguiente, null, 'nueva cola con siguiente null');
assert.strictEqual(l.cabeza.dato.id, 1);
verificarIds('4. eliminar la cola', l, [1, 2]);

// 5. eliminar algo que no existe
l = listaDe(1, 2, 3);
const antes = ids(l);
assert.strictEqual(l.eliminar(porId(99)), null);
assert.deepStrictEqual(ids(l), antes);
assert.strictEqual(l.tamanio, 3);
verificarIds('5. eliminar dato inexistente (lista intacta)', l, [1, 2, 3]);

// 6. insertar después de la cola
l = listaDe(1, 2, 3);
assert.strictEqual(l.insertarDespuesDe(porId(3), a(4, 'm4')), true);
assert.strictEqual(l.cola.dato.id, 4, 'la cola se actualizó');
assert.strictEqual(l.cola.siguiente, null);
verificarIds('6. insertar después de la cola', l, [1, 2, 3, 4]);
l.agregarAlFinal(a(5, 'm5'));   // la cola nueva sigue funcionando para O(1)
verificarIds('6b. agregarAlFinal tras actualizar cola', l, [1, 2, 3, 4, 5]);

// Extras
// eliminar intermedio
l = listaDe(1, 2, 3);
assert.strictEqual(l.eliminar(porId(2)).id, 2);
verificarIds('7. eliminar nodo intermedio', l, [1, 3]);

// insertar entre dos fechas (atención olvidada)
l = listaDe(1, 3);
assert.strictEqual(l.insertarDespuesDe(porId(1), a(2, 'm2')), true);
verificarIds('8. insertar entre dos nodos', l, [1, 2, 3]);

// insertar con condición que no existe / en lista vacía
l = listaDe(1, 2);
assert.strictEqual(l.insertarDespuesDe(porId(99), a(9, 'm9')), false);
verificarIds('9. insertarDespuesDe inexistente (lista intacta)', l, [1, 2]);
l = new ListaEnlazada();
assert.strictEqual(l.insertarDespuesDe(porId(1), a(9, 'm9')), false);
verificar('10. insertarDespuesDe en lista vacía', l, []);

// buscar
l = listaDe(1, 2, 3);
assert.strictEqual(l.buscar(porId(2)).id, 2);
assert.strictEqual(l.buscar(porId(99)), null);
assert.strictEqual(new ListaEnlazada().buscar(porId(1)), null);
console.log('  ✔ 11. buscar (existente, inexistente, lista vacía)');

// Escenario Patitas: registro duplicado -> eliminar solo UNO; última vacunación
const h = new ListaEnlazada();
[
  { fecha: '02/02', motivo: 'Vacunación' },
  { fecha: '15/03', motivo: 'Control de peso' },
  { fecha: '15/03', motivo: 'Control de peso' },   // duplicado
  { fecha: '20/05', motivo: 'Limpieza dental' },
  { fecha: '10/11', motivo: 'Vacunación' },
].forEach((x) => h.agregarAlFinal(x));
h.eliminar((d) => d.motivo === 'Control de peso');   // borra solo la primera coincidencia
assert.strictEqual(h.tamanio, 4);
let ultimaVacuna = null;
h.recorrer((d) => { if (d.motivo === 'Vacunación') ultimaVacuna = d; });
assert.strictEqual(ultimaVacuna.fecha, '10/11');
assert.deepStrictEqual(h.aArreglo().map((d) => d.motivo), ['Vacunación', 'Control de peso', 'Limpieza dental', 'Vacunación']);
console.log('  ✔ 12. escenario: duplicado eliminado y última vacunación = 10/11');

console.log('Todas las pruebas de la fase 2 pasaron.');
