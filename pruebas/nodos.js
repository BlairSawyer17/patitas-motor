const Nodo = require('../src/estructuras/Nodo');

// 1. Tres nodos con las atenciones de Lola (gata, 4 años)
const nodo1 = new Nodo({ fecha: '02/02', motivo: 'Vacunación',      veterinario: 'Dra. Ríos',  costo: 85000 });
const nodo2 = new Nodo({ fecha: '15/03', motivo: 'Control de peso',  veterinario: 'Dr. Gómez',  costo: 40000 });
const nodo3 = new Nodo({ fecha: '20/05', motivo: 'Limpieza dental',  veterinario: 'Dra. Ríos',  costo: 150000 });

// 2. Enlace manual en orden cronológico
nodo1.siguiente = nodo2;
nodo2.siguiente = nodo3;
// nodo3.siguiente ya es null: marca el final de la cadena

// 3. Referencia al primero
const cabeza = nodo1;

// 4. Recorrido e impresión
function imprimirHistorial(inicio) {
  let actual = inicio;
  let n = 1;
  while (actual !== null) {
    const a = actual.dato;
    console.log(`${n}. ${a.fecha} | ${a.motivo} | ${a.veterinario} | $${a.costo.toLocaleString('es-CO')}`);
    actual = actual.siguiente; // avanzar al siguiente nodo
    n++;
  }
}

// 5. Segundo recorrido: costo total
function costoTotal(inicio) {
  let actual = inicio;
  let total = 0;
  while (actual !== null) {
    total += actual.dato.costo;
    actual = actual.siguiente;
  }
  return total;
}

console.log('=== Historial de Lola ===');
imprimirHistorial(cabeza);
console.log(`Costo total: $${costoTotal(cabeza).toLocaleString('es-CO')}`);

// 6. "Perder" un enlace a propósito
console.log('\n=== Enlace perdido: cabeza.siguiente = null ===');
cabeza.siguiente = null;
imprimirHistorial(cabeza);
console.log(`Costo total: $${costoTotal(cabeza).toLocaleString('es-CO')}`);
