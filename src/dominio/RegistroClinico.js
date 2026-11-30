const ListaEnlazada = require('../estructuras/ListaEnlazada');

// Composición: el registro TIENE una ListaEnlazada por mascota.
// Índice: Map (nombre de mascota -> historial). Buscar el historial es O(1) promedio.
class RegistroClinico {
  constructor() {
    this.historiales = new Map(); // nombre -> ListaEnlazada de atenciones
    this.especies = new Map();    // nombre -> especie (dato informativo)
  }

  // Crea el historial si no existe y agrega la atención al final (O(1)).
  registrarAtencion(mascota, atencion, especie) {
    if (!this.historiales.has(mascota)) {
      this.historiales.set(mascota, new ListaEnlazada());
    }
    if (especie !== undefined) this.especies.set(mascota, especie);
    this.historiales.get(mascota).agregarAlFinal(atencion);
  }

  // Devuelve la ListaEnlazada de la mascota, o null si no existe.
  obtenerHistorial(mascota) {
    return this.historiales.get(mascota) || null;
  }

  obtenerMascotas() {
    return [...this.historiales.keys()];
  }

  obtenerEspecie(mascota) {
    return this.especies.get(mascota) || null;
  }

  // O(n): recorre el historial sumando costos.
  costoTotal(mascota) {
    const historial = this.obtenerHistorial(mascota);
    let total = 0;
    if (historial !== null) historial.recorrer((a) => { total += a.costo; });
    return total;
  }

  // Última vacunación usando buscar (sin índices).
  // buscar devuelve la PRIMERA coincidencia, así que la condición recuerda la
  // última atención que cumple y devuelve false para que el recorrido siga hasta el final.
  ultimaVacunacion(mascota) {
    const historial = this.obtenerHistorial(mascota);
    if (historial === null) return null;
    let ultima = null;
    historial.buscar((a) => {
      if (a.motivo.toLowerCase().includes('vacunación')) ultima = a;
      return false;
    });
    return ultima; // null si nunca hubo vacunación
  }
}

module.exports = RegistroClinico;
