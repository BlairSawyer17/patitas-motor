const assert = require('assert');
const ListaEnlazada = require('../src/estructuras/ListaEnlazada');

// Verifica el estado completo de la lista tras una operación.
function verificar(nombre, lista, esperado, clave = (x) => x) {
  assert.deepStrictEqual(lista.aArreglo().map(clave), esperado, `${nombre}: orden de datos`);
  assert.strictEqual(lista.tamanio, esperado.length, `${nombre}: tamanio`);
  assert.strictEqual(lista.obtenerTamanio(), esperado.length, `${nombre}: obtenerTamanio()`);
  assert.strictEqual(lista.estaVacia(), esperado.length === 0, `${nombre}: estaVacia()`);

  // contar nodos reales y ubicar el último
  let contados = 0, ultimo = null, actual = lista.cabeza;
  while (actual !== null) { contados++; ultimo = actual; actual = actual.siguiente; }
  assert.strictEqual(contados, lista.tamanio, `${nombre}: tamanio == nodos reales`);

  if (esperado.length === 0) {
    assert.strictEqual(lista.cabeza, null, `${nombre}: cabeza null`);
    assert.strictEqual(lista.cola, null, `${nombre}: cola null`);
  } else {
    assert.strictEqual(clave(lista.cabeza.dato), esperado[0], `${nombre}: dato de cabeza`);
    assert.strictEqual(clave(lista.cola.dato), esperado[esperado.length - 1], `${nombre}: dato de cola`);
    assert.strictEqual(lista.cola, ultimo, `${nombre}: cola es el último nodo real`);
    assert.strictEqual(lista.cola.siguiente, null, `${nombre}: cola.siguiente null`);
  }
  console.log(`  ✔ ${nombre}`);
}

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

if (require.main === module) {
  console.log('Fase 1: agregar al final / al inicio');

  // Caso 1: final, lista vacía
  let l = new ListaEnlazada();
  l.agregarAlFinal('A');
  verificar('1. agregarAlFinal en lista vacía', l, ['A']);
  assert.strictEqual(l.cabeza, l.cola, 'cabeza y cola son el mismo nodo');

  // Caso 2: final, un nodo
  l = new ListaEnlazada(); l.agregarAlFinal('A');
  l.agregarAlFinal('B');
  verificar('2. agregarAlFinal con un nodo', l, ['A', 'B']);

  // Caso 3: final, varios nodos
  l = new ListaEnlazada(); ['A', 'B', 'C'].forEach((x) => l.agregarAlFinal(x));
  l.agregarAlFinal('D');
  verificar('3. agregarAlFinal con varios nodos', l, ['A', 'B', 'C', 'D']);

  // Caso 4: inicio, lista vacía
  l = new ListaEnlazada();
  l.agregarAlInicio('A');
  verificar('4. agregarAlInicio en lista vacía', l, ['A']);
  assert.strictEqual(l.cabeza, l.cola, 'cabeza y cola son el mismo nodo');

  // Caso 5: inicio, un nodo
  l = new ListaEnlazada(); l.agregarAlFinal('A');
  l.agregarAlInicio('Z');
  verificar('5. agregarAlInicio con un nodo', l, ['Z', 'A']);

  // Caso 6: inicio, varios nodos
  l = new ListaEnlazada(); ['A', 'B', 'C'].forEach((x) => l.agregarAlFinal(x));
  l.agregarAlInicio('Z');
  verificar('6. agregarAlInicio con varios nodos', l, ['Z', 'A', 'B', 'C']);

  // Mezcla: digitalización de papel (inicio) + atenciones nuevas (final)
  l = new ListaEnlazada();
  l.agregarAlFinal('2026'); l.agregarAlInicio('2025'); l.agregarAlInicio('2024'); l.agregarAlFinal('2027');
  verificar('7. mezcla inicio/final', l, ['2024', '2025', '2026', '2027']);

  // Callback con índice
  const vistos = []; l.recorrer((d, i) => vistos.push(`${i}:${d}`));
  assert.deepStrictEqual(vistos, ['0:2024', '1:2025', '2:2026', '3:2027']);
  console.log('  ✔ recorrer(callback)');
  console.log('Todas las pruebas de la fase 1 pasaron.');

  // ---- Fase 2 ----
  {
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
  }
}
