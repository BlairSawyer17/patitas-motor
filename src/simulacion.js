const Recepcion = require('./Recepcion');

const DURACION_ATENCION = 20; // minutos, un solo consultorio

const aMinutos = (horas, minutos) => horas * 60 + minutos;
const formatoHora = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;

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

// Simulación por eventos: el reloj salta de evento en evento (llegadas y fin de atención).
function simular(llegadas) {
  const recepcion = new Recepcion();
  const pendientes = [...llegadas].sort((a, b) => a.horaLlegada - b.horaLlegada);
  const atenciones = [];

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

    // 2) consultorio libre: llamar al siguiente
    const turno = recepcion.llamarSiguiente();

    if (turno === null) {
      // nadie esperando: el reloj salta a la próxima llegada
      reloj = pendientes[siguienteLlegada].horaLlegada;
      continue;
    }

    const espera = reloj - turno.horaLlegada;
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

    reloj += DURACION_ATENCION; // el consultorio vuelve a quedar libre 20 min después
  }

  return {
    atenciones,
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

module.exports = { simular, imprimirReporte, llegadasSabado, formatoHora, aMinutos };

if (require.main === module) {
  imprimirReporte(simular(llegadasSabado));
}