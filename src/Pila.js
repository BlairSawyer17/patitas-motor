const Nodo = require('./Nodo');

// Pila LIFO (último en entrar, primero en salir) hecha con nodos.
// Decisión: nodos y no arreglo. Apilar/desapilar solo cambian la referencia `tope`:
// O(1) real en el peor caso, sin copiar nada cuando el arreglo tendría que crecer
// y reutilizando la misma clase Nodo que la Cola. Costo: un objeto por elemento.
class Pila {
  constructor() {
    this.tope = null;
    this.cantidad = 0;
  }

  // O(1): el nodo nuevo apunta al antiguo tope y pasa a ser el tope.
  apilar(dato) {
    const nuevo = new Nodo(dato);
    nuevo.siguiente = this.tope;
    this.tope = nuevo;
    this.cantidad++;
  }

  // O(1): quita el tope y lo devuelve. null si la pila está vacía.
  desapilar() {
    if (this.tope === null) return null;
    const saliente = this.tope;
    this.tope = saliente.siguiente;
    saliente.siguiente = null;
    this.cantidad--;
    return saliente.dato;
  }

  // O(1): mira el tope sin sacarlo. null si está vacía.
  verTope() {
    return this.tope === null ? null : this.tope.dato;
  }

  // O(1)
  estaVacia() {
    return this.cantidad === 0;
  }

  // O(1)
  tamanio() {
    return this.cantidad;
  }
}

module.exports = Pila;