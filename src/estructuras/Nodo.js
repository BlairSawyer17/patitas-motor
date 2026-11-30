// Un nodo guarda una atención clínica (dato) y una referencia al siguiente nodo.
class Nodo {
  constructor(dato) {
    this.dato = dato;      // la atención: { fecha, motivo, veterinario, costo }
    this.siguiente = null; // por ahora no apunta a nada
  }
}

module.exports = Nodo;
