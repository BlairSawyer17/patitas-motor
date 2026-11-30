const assert = require('assert');
const Cola = require('../src/estructuras/Cola');

// ---------- Parte 1: cinco turnos, orden FIFO ----------
const turnos = [
  { mascota: 'Lola',  tutor: 'Camila Rojas',   horaLlegada: '08:00', motivo: 'Vacunación anual' },
  { mascota: 'Toby',  tutor: 'Andrés Pérez',   horaLlegada: '08:05', motivo: 'Consulta por cojera' },
  { mascota: 'Mía',   tutor: 'Laura Gómez',    horaLlegada: '08:10', motivo: 'Control posquirúrgico' },
  { mascota: 'Max',   tutor: 'Julián Ortiz',   horaLlegada: '08:20', motivo: 'Revisión de piel' },
  { mascota: 'Simón', tutor: 'Daniela Castro', horaLlegada: '08:25', motivo: 'Corte de uñas' },
];

// verifica el estado completo de la cola
function verificar(nombre, cola, esperados) {
  assert.strictEqual(cola.tamanio(), esperados.length, `${nombre}: tamanio`);
  assert.strictEqual(cola.estaVacia(), esperados.length === 0, `${nombre}: estaVacia`);
  let contados = 0, ultimo = null, actual = cola.frente;
  while (actual !== null) { contados++; ultimo = actual; actual = actual.siguiente; }
  assert.strictEqual(contados, cola.tamanio(), `${nombre}: tamanio == nodos reales`);
  if (esperados.length === 0) {
    assert.strictEqual(cola.frente, null, `${nombre}: frente null`);
    assert.strictEqual(cola.final, null, `${nombre}: final null`);
    assert.strictEqual(cola.verFrente(), null, `${nombre}: verFrente null`);
  } else {
    assert.strictEqual(cola.verFrente(), esperados[0], `${nombre}: verFrente`);
    assert.strictEqual(cola.final.dato, esperados[esperados.length - 1], `${nombre}: dato del final`);
    assert.strictEqual(cola.final, ultimo, `${nombre}: final es el último nodo real`);
    assert.strictEqual(cola.final.siguiente, null, `${nombre}: final.siguiente null`);
  }
  console.log(`  ✔ ${nombre}`);
}

console.log('Cola FIFO: cinco turnos');
const cola = new Cola();
verificar('cola nueva está vacía', cola, []);

turnos.forEach((t, i) => {
  cola.encolar(t);
  verificar(`encolar ${t.mascota}`, cola, turnos.slice(0, i + 1));
});

// verFrente no saca a nadie
assert.strictEqual(cola.verFrente(), turnos[0]);
assert.strictEqual(cola.tamanio(), 5);
console.log('  ✔ verFrente no modifica la cola');

// salen exactamente en el orden de llegada
const salida = [];
while (!cola.estaVacia()) {
  salida.push(cola.desencolar());
  verificar(`desencolar #${salida.length}`, cola, turnos.slice(salida.length));
}
assert.deepStrictEqual(salida.map((t) => t.mascota), ['Lola', 'Toby', 'Mía', 'Max', 'Simón']);
assert.deepStrictEqual(salida, turnos);
console.log('  ✔ los cinco turnos salieron en orden de llegada');

// cola vacía: desencolar devuelve null, sin errores, estado válido
assert.strictEqual(cola.desencolar(), null);
assert.strictEqual(cola.desencolar(), null);
verificar('desencolar en cola vacía (dos veces)', cola, []);

// la cola sigue funcionando después de vaciarse
cola.encolar(turnos[0]);
assert.strictEqual(cola.frente, cola.final);
verificar('reutilizar cola después de vaciarla', cola, [turnos[0]]);
assert.strictEqual(cola.desencolar(), turnos[0]);
verificar('vaciar de nuevo', cola, []);

console.log('Pruebas de la cola: OK\n');

// ---------- Parte 2: medición con 100.000 turnos ----------
const N = 100000;
const lote = Array.from({ length: N }, (_, i) => ({
  mascota: `Mascota ${i}`, tutor: `Tutor ${i}`, horaLlegada: 480 + i, motivo: 'Consulta',
}));

console.log(`Medición con ${N.toLocaleString('es-CO')} turnos`);

// Cola con nodos
const cn = new Cola();
let sumaCola = 0;
console.time('Cola (nodos)   encolar');
for (let i = 0; i < N; i++) cn.encolar(lote[i]);
console.timeEnd('Cola (nodos)   encolar');
console.time('Cola (nodos)   desencolar');
while (!cn.estaVacia()) sumaCola += cn.desencolar().horaLlegada;
console.timeEnd('Cola (nodos)   desencolar');

// Arreglo con push / shift
const arr = [];
let sumaArreglo = 0;
console.time('Arreglo (push)  encolar');
for (let i = 0; i < N; i++) arr.push(lote[i]);
console.timeEnd('Arreglo (push)  encolar');
console.time('Arreglo (shift) desencolar');
while (arr.length > 0) sumaArreglo += arr.shift().horaLlegada;
console.timeEnd('Arreglo (shift) desencolar');

// ambas implementaciones sacaron lo mismo, en el mismo orden
assert.strictEqual(sumaCola, sumaArreglo);
console.log('Ambas implementaciones procesaron los mismos turnos.');