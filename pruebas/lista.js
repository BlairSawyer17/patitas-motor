const assert = require('assert');
const ListaEnlazada = require('../src/ListaEnlazada');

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
module.exports = { verificar };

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
}
