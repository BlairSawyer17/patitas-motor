const Nodo = require('./Nodo');

// Formato por defecto de imprimirAlReves: una atención clínica o cualquier otro dato.
function formatoPorDefecto(dato) {
  if (dato !== null && typeof dato === 'object' && 'motivo' in dato) {
    return `${dato.fecha} | ${dato.motivo} | ${dato.veterinario} | $${dato.costo.toLocaleString('es-CO')}`;
  }
  return String(dato);
}

class ListaEnlazada {
  constructor() {
    this.cabeza = null; // primer nodo
    this.cola = null;   // último nodo
    this.tamanio = 0;   // cantidad de nodos
  }

  // O(1): usa la cola, no recorre.
  agregarAlFinal(dato) {
    const nuevo = new Nodo(dato);
    if (this.cola === null) {          // lista vacía
      this.cabeza = nuevo;
    } else {
      this.cola.siguiente = nuevo;     // enlazar primero...
    }
    this.cola = nuevo;                 // ...y luego mover la cola
    this.tamanio++;
  }

  // O(1): usa la cabeza, no recorre.
  agregarAlInicio(dato) {
    const nuevo = new Nodo(dato);
    nuevo.siguiente = this.cabeza;     // enlazar al antiguo primero (null si vacía)
    this.cabeza = nuevo;
    if (this.cola === null) {          // lista vacía: también es la cola
      this.cola = nuevo;
    }
    this.tamanio++;
  }

  // O(n): ejecuta callback(dato, indice) por cada dato.
  recorrer(callback) {
    let actual = this.cabeza;
    let i = 0;
    while (actual !== null) {
      callback(actual.dato, i);
      actual = actual.siguiente;
      i++;
    }
  }

  // O(n)
  aArreglo() {
    const resultado = [];
    this.recorrer((dato) => resultado.push(dato));
    return resultado;
  }

  // O(1)
  estaVacia() {
    return this.tamanio === 0;
  }

  // O(1)
  obtenerTamanio() {
    return this.tamanio;
  }

  // O(n) peor caso: devuelve el primer dato que cumple condicion(dato), o null.
  buscar(condicion) {
    let actual = this.cabeza;
    while (actual !== null) {
      if (condicion(actual.dato)) return actual.dato;
      actual = actual.siguiente;
    }
    return null;
  }

  // O(n) peor caso: inserta un nodo nuevo después del primer nodo que cumpla condicion.
  // Devuelve true si insertó, false si no encontró el nodo (la lista no cambia).
  insertarDespuesDe(condicion, dato) {
    let actual = this.cabeza;
    while (actual !== null && !condicion(actual.dato)) {
      actual = actual.siguiente;
    }
    if (actual === null) return false;   // vacía o sin coincidencia

    const nuevo = new Nodo(dato);
    nuevo.siguiente = actual.siguiente;  // 1) nuevo ──► resto de la cadena
    actual.siguiente = nuevo;            // 2) nodo encontrado ──► nuevo
    if (actual === this.cola) {          // insertó tras la cola: nueva cola
      this.cola = nuevo;
    }
    this.tamanio++;
    return true;
  }

  // O(n) peor caso: elimina el primer nodo que cumpla condicion y devuelve su dato,
  // o null si no existe (la lista no cambia).
  eliminar(condicion) {
    let anterior = null;
    let actual = this.cabeza;
    while (actual !== null && !condicion(actual.dato)) {
      anterior = actual;
      actual = actual.siguiente;
    }
    if (actual === null) return null;    // lista vacía o dato inexistente

    if (anterior === null) {             // era la cabeza
      this.cabeza = actual.siguiente;
    } else {                             // intermedio o cola: saltar el nodo
      anterior.siguiente = actual.siguiente;
    }
    if (actual === this.cola) {          // era la cola (o el único nodo)
      this.cola = anterior;              // null si la lista quedó vacía
    }
    actual.siguiente = null;             // desconectar el nodo eliminado
    this.tamanio--;
    return actual.dato;
  }

  // ---------- Versiones recursivas (caso base: nodo null) ----------
  // Cada método público delega en una función auxiliar que recibe un nodo.
  // Memoria: O(n) de pila de llamadas (una llamada apilada por nodo).

  tamanioRecursivo() {
    return this._tamanioDesde(this.cabeza);
  }

  _tamanioDesde(nodo) {
    if (nodo === null) return 0;
    return 1 + this._tamanioDesde(nodo.siguiente);
  }

  // Suma el campo `costo` de cada atención.
  costoTotalRecursivo() {
    return this._costoDesde(this.cabeza);
  }

  _costoDesde(nodo) {
    if (nodo === null) return 0;
    return nodo.dato.costo + this._costoDesde(nodo.siguiente);
  }

  // Devuelve el primer dato que cumple la condición, o null. Retorno temprano.
  buscarRecursivo(condicion) {
    return this._buscarDesde(this.cabeza, condicion);
  }

  _buscarDesde(nodo, condicion) {
    if (nodo === null) return null;
    if (condicion(nodo.dato)) return nodo.dato;
    return this._buscarDesde(nodo.siguiente, condicion);
  }

  // Muestra del más reciente al más antiguo, sin arreglos ni pilas explícitas:
  // imprime DESPUÉS de la llamada recursiva, así la pila de llamadas invierte el orden.
  imprimirAlReves(formato = formatoPorDefecto) {
    this._alRevesDesde(this.cabeza, formato);
  }

  _alRevesDesde(nodo, formato) {
    if (nodo === null) return;
    this._alRevesDesde(nodo.siguiente, formato);
    console.log(formato(nodo.dato));
  }
}

module.exports = ListaEnlazada;