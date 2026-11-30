const Pila = require('../estructuras/Pila');

// Envuelve a un RegistroClinico y permite deshacer/rehacer.
// Cada acción se guarda como un objeto que dice qué se hizo y con qué datos revertirla:
//   { tipo: 'agregar',  mascota, atencion }
//   { tipo: 'eliminar', mascota, atencion, despuesDe }   // despuesDe: atención que estaba antes (null si era la primera)
// Se comparan atenciones por identidad (===): se revierte exactamente ese objeto,
// aunque haya otra atención idéntica en el historial.
class Editor {
  constructor(registro) {
    this.registro = registro;
    this.pilaDeshacer = new Pila();
    this.pilaRehacer = new Pila();
  }

  // Registra una atención al final del historial de la mascota.
  agregar(mascota, atencion) {
    this.registro.registrarAtencion(mascota, atencion);
    this.pilaDeshacer.apilar({ tipo: 'agregar', mascota, atencion });
    this.pilaRehacer = new Pila(); // regla: una acción nueva invalida lo que se podía rehacer
  }

  // Elimina la primera atención que cumpla la condición. Devuelve el dato eliminado o null.
  // Si no hay nada que eliminar, no registra ninguna acción.
  eliminar(mascota, condicion) {
    const historial = this.registro.obtenerHistorial(mascota);
    if (historial === null) return null;

    // guardar qué atención quedaba justo antes, para poder reinsertar en el mismo lugar
    let despuesDe = null;
    let encontrada = false;
    historial.recorrer((a) => {
      if (encontrada) return;
      if (condicion(a)) encontrada = true;
      else despuesDe = a;
    });

    const atencion = historial.eliminar(condicion);
    if (atencion === null) return null;

    this.pilaDeshacer.apilar({ tipo: 'eliminar', mascota, atencion, despuesDe });
    this.pilaRehacer = new Pila();
    return atencion;
  }

  // Revierte la última acción. Devuelve la acción revertida, o null si no hay nada que deshacer.
  deshacer() {
    if (this.pilaDeshacer.estaVacia()) return null;
    const accion = this.pilaDeshacer.desapilar();
    this._revertir(accion);
    this.pilaRehacer.apilar(accion);
    return accion;
  }

  // Vuelve a aplicar la última acción deshecha. Devuelve la acción, o null si no hay nada que rehacer.
  rehacer() {
    if (this.pilaRehacer.estaVacia()) return null;
    const accion = this.pilaRehacer.desapilar();
    this._aplicar(accion);
    this.pilaDeshacer.apilar(accion); // sin vaciar la pila de rehacer
    return accion;
  }

  _aplicar(accion) {
    if (accion.tipo === 'agregar') {
      this.registro.registrarAtencion(accion.mascota, accion.atencion);
    } else {
      this.registro.obtenerHistorial(accion.mascota).eliminar((a) => a === accion.atencion);
    }
  }

  _revertir(accion) {
    const historial = this.registro.obtenerHistorial(accion.mascota);
    if (accion.tipo === 'agregar') {
      historial.eliminar((a) => a === accion.atencion);
    } else if (accion.despuesDe === null) {
      historial.agregarAlInicio(accion.atencion);
    } else {
      historial.insertarDespuesDe((a) => a === accion.despuesDe, accion.atencion);
    }
  }
}

module.exports = Editor;