const Cola = require('../estructuras/Cola');

// Recepción con dos colas FIFO: urgencias y generales.
// Política: las urgencias se atienden antes que cualquier consulta general;
// dentro de cada cola se respeta el orden de llegada.
class Recepcion {
  constructor() {
    this.urgencias = new Cola();
    this.generales = new Cola();
  }

  // O(1): el turno va a la cola que corresponde a su tipo.
  registrarLlegada(turno) {
    if (turno.tipo === 'Urgencia') {
      this.urgencias.encolar(turno);
    } else if (turno.tipo === 'General') {
      this.generales.encolar(turno);
    } else {
      throw new Error(`Tipo de turno desconocido: "${turno.tipo}"`);
    }
  }

  // O(1): primero urgencias; si no hay, generales; si no hay nadie, null.
  llamarSiguiente() {
    if (!this.urgencias.estaVacia()) return this.urgencias.desencolar();
    return this.generales.desencolar(); // devuelve null si también está vacía
  }

  // O(1)
  cantidadEsperando() {
    return this.urgencias.tamanio() + this.generales.tamanio();
  }
}

module.exports = Recepcion;