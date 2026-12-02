const Recepcion = require('./dominio/Recepcion');
const Editor = require('./dominio/Editor');
const { cargarRegistro } = require('./reporte');

const DURACION_ATENCION = 20;   // minutos, un solo consultorio
const FECHA_SABADO = '28/11';   // fecha con la que se registran las atenciones de la mañana

const aMinutos = (horas, minutos) => horas * 60 + minutos;
const formatoHora = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
const pesos = (n) => '$' + n.toLocaleString('es-CO');

// La mañana del sábado. Horas expresadas en minutos desde las 0:00.
const llegadasSabado = [
  { mascota: 'Toby',  tipo: 'General',  horaLlegada: aMinutos(8, 0),  motivo: 'Control de vacunas' },
  { mascota: 'Max',   tipo: 'General',  horaLlegada: aMinutos(8, 5),  motivo: 'Revisión de piel' },
  { mascota: 'Luna',  tipo: 'Urgencia', horaLlegada: aMinutos(8, 10), motivo: 'Intoxicación' },
  { mascota: 'Simón', tipo: 'General',  horaLlegada: aMinutos(8, 20), motivo: 'Corte de uñas' },
  { mascota: 'Kira',  tipo: 'Urgencia', horaLlegada: aMinutos(8, 25), motivo: 'Herida en pata' },
  { mascota: 'Nala',  tipo: 'General',  horaLlegada: aMinutos(8, 40), motivo: 'Desparasitación' },
  { mascota: 'Rocky', tipo: 'Urgencia', horaLlegada: aMinutos(9, 0),  motivo: 'Dificultad para respirar' },
];

// Error simulado de la recepcionista: la atención de Kira se registra en el historial de Luna.
const ERRORES_RECEPCIONISTA = { Kira: 'Luna' };

// Llama al siguiente con seguridad: si la sala está vacía muestra un mensaje y devuelve null.
function llamarConSeguridad(recepcion) {
  const turno = recepcion.llamarSiguiente();
  if (turno === null) {
    console.log('Aviso: la sala de espera está vacía, no hay nadie a quien llamar.');
  }
  return turno;
}

// Simulación por eventos: el reloj salta de evento en evento (llegadas y fin de atención).
// Si se pasa un `editor`, cada atención terminada se registra en el historial de la mascota.
function simular(llegadas, { editor = null, errores = {} } = {}) {
  const recepcion = new Recepcion();
  const pendientes = [...llegadas].sort((a, b) => a.horaLlegada - b.horaLlegada);
  const atenciones = [];
  const registradas = []; // { mascota, atencion } tal como quedaron finalmente
  const incidentes = [];

  // acumuladores para los promedios
  let sumaEsperaUrgencias = 0, cantidadUrgencias = 0;
  let sumaEsperaGenerales = 0, cantidadGenerales = 0;

  let reloj = pendientes.length > 0 ? pendientes[0].horaLlegada : 0; // consultorio libre en `reloj`
  let siguienteLlegada = 0;

  while (atenciones.length < pendientes.length) {
    // 1) registrar todo el que ya llegó (incluye a quien llega justo en este minuto)
    while (siguienteLlegada < pendientes.length && pendientes[siguienteLlegada].horaLlegada <= reloj) {
      recepcion.registrarLlegada(pendientes[siguienteLlegada]);
      siguienteLlegada++;
    }

    // 2) nadie esperando: el reloj salta a la próxima llegada
    if (recepcion.cantidadEsperando() === 0) {
      reloj = pendientes[siguienteLlegada].horaLlegada;
      continue;
    }

    // 3) consultorio libre: llamar al siguiente
    const turno = llamarConSeguridad(recepcion);
    const espera = reloj - turno.horaLlegada;
    const horaFin = reloj + DURACION_ATENCION;
    atenciones.push({
      orden: atenciones.length + 1,
      mascota: turno.mascota,
      tipo: turno.tipo,
      motivo: turno.motivo,
      horaLlegada: turno.horaLlegada,
      horaAtencion: reloj,
      espera,
    });

    if (turno.tipo === 'Urgencia') { sumaEsperaUrgencias += espera; cantidadUrgencias++; }
    else { sumaEsperaGenerales += espera; cantidadGenerales++; }

    // 4) atención terminada: queda en el historial de la mascota, a través del Editor
    if (editor !== null) {
      const atencion = { fecha: FECHA_SABADO, motivo: turno.motivo, veterinario: 'Sin asignar', costo: 0 };
      const destino = errores[turno.mascota] || turno.mascota; // la recepcionista a veces se equivoca
      editor.agregar(destino, atencion);

      // control: ¿la atención quedó en el historial de SU mascota?
      const historial = editor.registro.obtenerHistorial(turno.mascota);
      const quedoBien = historial !== null && historial.buscar((a) => a === atencion) !== null;
      if (!quedoBien) {
        incidentes.push(
          `${formatoHora(horaFin)}: la atención de ${turno.mascota} ("${turno.motivo}") quedó en el historial de ${destino}. ` +
          `Se corrige con deshacer y se registra en el historial correcto.`
        );
        editor.deshacer();
        editor.agregar(turno.mascota, atencion);
      }
      registradas.push({ mascota: turno.mascota, atencion });
    }

    reloj = horaFin; // el consultorio vuelve a quedar libre 20 min después
  }

  return {
    atenciones,
    registradas,
    incidentes,
    promedioUrgencias: cantidadUrgencias > 0 ? sumaEsperaUrgencias / cantidadUrgencias : 0,
    promedioGenerales: cantidadGenerales > 0 ? sumaEsperaGenerales / cantidadGenerales : 0,
    horaFin: reloj,
  };
}

function imprimirReporte(resultado) {
  console.log('=== Reporte de atención – mañana del sábado ===');
  console.log('#  Mascota  Tipo      Llegada  Atención  Espera');
  for (const a of resultado.atenciones) {
    console.log(
      `${String(a.orden).padEnd(3)}${a.mascota.padEnd(9)}${a.tipo.padEnd(10)}` +
      `${formatoHora(a.horaLlegada).padEnd(9)}${formatoHora(a.horaAtencion).padEnd(10)}${a.espera} min`
    );
  }
  console.log('');
  console.log(`Espera promedio urgencias: ${resultado.promedioUrgencias.toFixed(2)} min`);
  console.log(`Espera promedio generales: ${resultado.promedioGenerales.toFixed(2)} min`);
  console.log(`Último paciente termina a las ${formatoHora(resultado.horaFin)}`);
}

function imprimirIncidentes(resultado, editor) {
  console.log('\n=== Incidente de recepción ===');
  if (resultado.incidentes.length === 0) {
    console.log('Sin incidentes.');
    return;
  }
  resultado.incidentes.forEach((m) => console.log(`- ${m}`));
  console.log(`- Pila de deshacer: ${editor.pilaDeshacer.tamanio()} acciones. ` +
              `Pila de rehacer: ${editor.pilaRehacer.tamanio()} (registrar la atención correcta vació lo que se podía rehacer).`);
}

function imprimirHistoriales(resultado, registro) {
  console.log('\n=== Historial actualizado de las mascotas atendidas ===');
  for (const a of resultado.atenciones) {
    const historial = registro.obtenerHistorial(a.mascota);
    console.log(`${a.mascota} (${historial.obtenerTamanio()} ${historial.obtenerTamanio() === 1 ? 'atención' : 'atenciones'})`);
    historial.recorrer((x, i) => {
      console.log(`  ${i + 1}. ${x.fecha} | ${x.motivo} | ${x.veterinario} | ${pesos(x.costo)}`);
    });
  }
}

// Cada atención debe estar exactamente una vez en el historial de SU mascota y en ningún otro.
function verificarHistoriales(resultado, registro) {
  let correctas = 0;
  for (const { mascota, atencion } of resultado.registradas) {
    let apariciones = 0, enCorrecto = 0;
    for (const nombre of registro.obtenerMascotas()) {
      registro.obtenerHistorial(nombre).recorrer((x) => {
        if (x === atencion) { apariciones++; if (nombre === mascota) enCorrecto++; }
      });
    }
    if (apariciones === 1 && enCorrecto === 1) correctas++;
  }
  return { correctas, total: resultado.registradas.length };
}

function ejecutarManana() {
  const registro = cargarRegistro();       // historiales que ya existían (v0.1)
  const editor = new Editor(registro);
  const resultado = simular(llegadasSabado, { editor, errores: ERRORES_RECEPCIONISTA });

  imprimirReporte(resultado);
  imprimirIncidentes(resultado, editor);
  imprimirHistoriales(resultado, registro);

  const { correctas, total } = verificarHistoriales(resultado, registro);
  console.log(`\nVerificación: ${correctas} de ${total} atenciones están en el historial correcto.`);

  // validación de seguridad: llamar con la sala vacía no falla
  console.log('\n=== Fin de la mañana: ¿queda alguien en la sala? ===');
  llamarConSeguridad(new Recepcion());
  return { resultado, registro, editor };
}

module.exports = {
  simular, imprimirReporte, ejecutarManana, llamarConSeguridad, verificarHistoriales,
  llegadasSabado, ERRORES_RECEPCIONISTA, formatoHora, aMinutos, imprimirIncidentes, imprimirHistoriales
};

if (require.main === module) {
  ejecutarManana();
}