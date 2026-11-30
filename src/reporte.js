const RegistroClinico = require('./dominio/RegistroClinico');

// Datos digitalizados hasta ahora (costos en pesos colombianos).
const datos = [
  { mascota: 'Lola', especie: 'gata',  fecha: '02/02', motivo: 'Vacunación anual',      veterinario: 'Dra. Ríos', costo: 85000 },
  { mascota: 'Lola', especie: 'gata',  fecha: '15/03', motivo: 'Control de peso',       veterinario: 'Dr. Gómez', costo: 40000 },
  { mascota: 'Lola', especie: 'gata',  fecha: '20/05', motivo: 'Limpieza dental',       veterinario: 'Dra. Ríos', costo: 150000 },
  { mascota: 'Toby', especie: 'perro', fecha: '10/01', motivo: 'Consulta por cojera',   veterinario: 'Dr. Gómez', costo: 60000 },
  { mascota: 'Toby', especie: 'perro', fecha: '12/01', motivo: 'Radiografía de pata',   veterinario: 'Dr. Gómez', costo: 120000 },
  { mascota: 'Toby', especie: 'perro', fecha: '05/04', motivo: 'Vacunación anual',      veterinario: 'Dra. Ríos', costo: 85000 },
  { mascota: 'Mía',  especie: 'gata',  fecha: '18/02', motivo: 'Esterilización',        veterinario: 'Dra. Ríos', costo: 280000 },
  { mascota: 'Mía',  especie: 'gata',  fecha: '25/02', motivo: 'Control posquirúrgico', veterinario: 'Dra. Ríos', costo: 0 },
];

const pesos = (n) => '$' + n.toLocaleString('es-CO');

function cargarRegistro() {
  const registro = new RegistroClinico();
  for (const { mascota, especie, ...atencion } of datos) {
    registro.registrarAtencion(mascota, atencion, especie);
  }
  return registro;
}

function generarReporte(registro) {
  const lineas = ['=== Reporte de historiales clínicos – Patitas ===', ''];
  for (const mascota of registro.obtenerMascotas()) {
    const historial = registro.obtenerHistorial(mascota);
    lineas.push(`${mascota} (${registro.obtenerEspecie(mascota)})`);
    historial.recorrer((a, i) => {
      lineas.push(`  ${i + 1}. ${a.fecha} | ${a.motivo} | ${a.veterinario} | ${pesos(a.costo)}`);
    });
    const vacuna = registro.ultimaVacunacion(mascota);
    lineas.push(`  Atenciones: ${historial.obtenerTamanio()}`);
    lineas.push(`  Costo total: ${pesos(registro.costoTotal(mascota))}`);
    lineas.push(`  Última vacunación: ${vacuna ? `${vacuna.fecha} (${vacuna.veterinario})` : 'sin registro'}`);
    lineas.push('');
  }
  return lineas.join('\n');
}

module.exports = { cargarRegistro, generarReporte };

if (require.main === module) {
  console.log(generarReporte(cargarRegistro()));
}
