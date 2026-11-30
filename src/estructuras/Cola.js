const Nodo = require('./Nodo');

// Cola FIFO (primero en entrar, primero en salir) hecha con nodos.
// frente: nodo que sale primero.  final: nodo que entró último.
class Cola {
  constructor() {
    this.frente = null;
    this.final = null;
    this.cantidad = 0;
  }

  // O(1): enlaza el nodo nuevo detrás del final, sin recorrer.
  encolar(dato) {
    const nuevo = new Nodo(dato);
    if (this.final === null) {         // cola vacía: es frente y final a la vez
      this.frente = nuevo;
    } else {
      this.final.siguiente = nuevo;
    }
    this.final = nuevo;
    this.cantidad++;
  }

  // O(1): saca el nodo del frente. Devuelve null si la cola está vacía.
  desencolar() {
    if (this.frente === null) return null;
    const saliente = this.frente;
    this.frente = saliente.siguiente;
    if (this.frente === null) {        // quedó vacía: final también debe ser null
      this.final = null;
    }
    saliente.siguiente = null;         // desconectar el nodo que salió
    this.cantidad--;
    return saliente.dato;
  }

  // O(1): mira quién sigue sin sacarlo. null si está vacía.
  verFrente() {
    return this.frente === null ? null : this.frente.dato;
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

module.exports = Cola;