// Demostración de Patitas v1.0. Se ejecuta con:  node demo.js
const {
  catalogo, contarServicios, listarCatalogo, profundidad,
  buscarServicio, rutaDeServicio, precioPaquete, serviciosEnRango,
} = require('./src/dominio/catalogo');
const Recepcion = require('./src/dominio/Recepcion');
const Editor = require('./src/dominio/Editor');
const { cargarRegistro } = require('./src/reporte');
const {
  simular, imprimirReporte, imprimirIncidentes, imprimirHistoriales,
  verificarHistoriales, llamarConSeguridad, llegadasSabado, ERRORES_RECEPCIONISTA,
} = require('./src/simulacion');

const pesos = (n) => '$' + n.toLocaleString('es-CO');
const titulo = (t) => console.log(`\n${'='.repeat(64)}\n${t}\n${'='.repeat(64)}`);

console.log('PATITAS · motor de historiales y atención · demostración v1.0');

// ---------------------------------------------------------------- 1
titulo('1. Catálogo de servicios (jerarquía)');
listarCatalogo(catalogo);
console.log(`\n${contarServicios(catalogo)} servicios en ${profundidad(catalogo)} niveles de profundidad.`);

// ---------------------------------------------------------------- 2
titulo('2. Simulación de la mañana con urgencias');
const registro = cargarRegistro();            // historiales que ya existían
const editor = new Editor(registro);
const resultado = simular(llegadasSabado, { editor, errores: ERRORES_RECEPCIONISTA });
imprimirReporte(resultado);
console.log('\nSi alguien llama al siguiente con la sala vacía:');
llamarConSeguridad(new Recepcion());

// ---------------------------------------------------------------- 3
titulo('3. Corrección con deshacer y rehacer');
imprimirIncidentes(resultado, editor);

const accionRehacerError = editor.rehacer();
console.log(`\n¿Se puede rehacer el registro equivocado? ${accionRehacerError === null
  ? 'No: registrar la atención correcta vació la pila de rehacer.' : 'Sí (esto no debería pasar).'}`);

const nala = () => registro.obtenerHistorial('Nala').obtenerTamanio();
console.log(`\nLa recepcionista deshace la última acción registrada. Atenciones de Nala: ${nala()}`);
const deshecha = editor.deshacer();
console.log(`  Deshecho: "${deshecha.atencion.motivo}" de ${deshecha.mascota}. Atenciones de Nala ahora: ${nala()}`);
editor.rehacer();
console.log(`  Rehecho. Atenciones de Nala otra vez: ${nala()}`);

// ---------------------------------------------------------------- 4
titulo('4. Historiales finales');
imprimirHistoriales(resultado, registro);
const { correctas, total } = verificarHistoriales(resultado, registro);
console.log(`\nVerificación: ${correctas} de ${total} atenciones están en el historial correcto.`);

// ---------------------------------------------------------------- 5
titulo('5. Búsqueda de un servicio: ruta y precio de paquete');
for (const nombre of ['Gata', 'Consulta oftalmológica', 'Peluquería']) {
  const servicio = buscarServicio(catalogo, nombre);
  const ruta = rutaDeServicio(catalogo, nombre);
  if (servicio === null) {
    console.log(`\n"${nombre}": no existe en el catálogo (búsqueda y ruta devuelven null).`);
    continue;
  }
  console.log(`\n"${nombre}": ${pesos(servicio.precio)}`);
  console.log(`  Ruta: ${ruta.join(' › ')}`);
  const categoria = catalogo.subcategorias.find((c) => c.nombre === ruta[1]);
  console.log(`  Paquete completo de ${categoria.nombre}: ${pesos(precioPaquete(categoria))} (10 % de descuento sobre el total)`);
}
const enRango = serviciosEnRango(catalogo, 80000, 150000);
console.log(`\nServicios entre ${pesos(80000)} y ${pesos(150000)}: ${enRango.map((s) => s.nombre).join(', ')}`);


console.log('\nFin de la demostración.');
