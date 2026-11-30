// Catálogo de servicios de Patitas.
// Cada categoría: nombre, servicios (nombre y precio) y subcategorías con la misma forma.
const catalogo = {
  nombre: 'Patitas',
  servicios: [],
  subcategorias: [
    {
      nombre: 'Consultas',
      servicios: [
        { nombre: 'Consulta general', precio: 60000 },
        { nombre: 'Consulta a domicilio', precio: 90000 },
      ],
      subcategorias: [
        {
          nombre: 'Especializada',
          servicios: [
            { nombre: 'Dermatología', precio: 110000 },
            { nombre: 'Cardiología', precio: 130000 },
          ],
          subcategorias: [
            {
              nombre: 'Oftalmología',
              servicios: [{ nombre: 'Consulta oftalmológica', precio: 160000 }],
              subcategorias: [],
            },
          ],
        },
      ],
    },
    {
      nombre: 'Cirugías',
      servicios: [],
      subcategorias: [
        {
          nombre: 'Esterilización',
          servicios: [
            { nombre: 'Gata', precio: 280000 },
            { nombre: 'Perra', precio: 350000 },
          ],
          subcategorias: [],
        },
        {
          nombre: 'Limpieza dental',
          servicios: [{ nombre: 'Con anestesia', precio: 150000 }],
          subcategorias: [],
        },
      ],
    },
    {
      nombre: 'Vacunas',
      servicios: [
        { nombre: 'Rabia', precio: 45000 },
        { nombre: 'Triple felina', precio: 85000 },
      ],
      subcategorias: [],
    },
  ],
};

const formatoPrecio = (n) => '$' + n.toLocaleString('es-CO');

// Cuenta los servicios de la categoría y de todas sus subcategorías, a cualquier profundidad.
function contarServicios(categoria) {
  let total = categoria.servicios.length;           // servicios propios
  for (const sub of categoria.subcategorias) {      // sin subcategorías: no itera (caso base implícito)
    total += contarServicios(sub);                  // combinación: sumar
  }
  return total;
}

// Imprime el catálogo con sangría según el nivel y el precio de cada servicio.
function listarCatalogo(categoria, nivel = 0) {
  const sangria = ' '.repeat(nivel * 2);
  console.log(`${sangria}${categoria.nombre}`);
  for (const servicio of categoria.servicios) {
    console.log(`${sangria}  - ${servicio.nombre}: ${formatoPrecio(servicio.precio)}`);
  }
  for (const sub of categoria.subcategorias) {
    listarCatalogo(sub, nivel + 1);
  }
}

// Niveles del catálogo: la raíz cuenta como 1. 1 + el máximo entre sus subcategorías.
function profundidad(categoria) {
  let maxHijos = 0;                                  // sin subcategorías: profundidad 1
  for (const sub of categoria.subcategorias) {
    maxHijos = Math.max(maxHijos, profundidad(sub));
  }
  return 1 + maxHijos;
}

// Busca un servicio por nombre en la categoría y en todas sus subcategorías.
// Retorno temprano: se detiene en cuanto lo encuentra.
function buscarServicio(categoria, nombre) {
  for (const servicio of categoria.servicios) {
    if (servicio.nombre === nombre) return servicio;
  }
  for (const sub of categoria.subcategorias) {
    const encontrado = buscarServicio(sub, nombre);
    if (encontrado !== null) return encontrado;      // no seguir buscando
  }
  return null;
}

// Devuelve la ruta completa hasta el servicio, por ejemplo
// ["Patitas", "Cirugías", "Esterilización", "Gata"], o null si no existe.
function rutaDeServicio(categoria, nombre) {
  for (const servicio of categoria.servicios) {
    if (servicio.nombre === nombre) return [categoria.nombre, servicio.nombre];
  }
  for (const sub of categoria.subcategorias) {
    const resto = rutaDeServicio(sub, nombre);
    if (resto !== null) return [categoria.nombre, ...resto]; // se antepone al volver
  }
  return null;
}

// Auxiliar recursiva: suma TODOS los servicios de la categoría y sus subcategorías (sin descuento).
function sumaServicios(categoria) {
  let total = 0;
  for (const servicio of categoria.servicios) total += servicio.precio;
  for (const sub of categoria.subcategorias) total += sumaServicios(sub);
  return total;
}

const DESCUENTO_PAQUETE = 10; // por ciento

// Principal: suma recursiva primero y descuento UNA sola vez, al final.
function precioPaquete(categoria) {
  const total = sumaServicios(categoria);
  return (total * (100 - DESCUENTO_PAQUETE)) / 100;
}

// Auxiliar recursiva: agrega al arreglo `acumulado` los servicios con min <= precio <= max.
function recolectarEnRango(categoria, min, max, acumulado) {
  for (const servicio of categoria.servicios) {
    if (servicio.precio >= min && servicio.precio <= max) acumulado.push(servicio);
  }
  for (const sub of categoria.subcategorias) {
    recolectarEnRango(sub, min, max, acumulado);
  }
}

// Principal: devuelve todos los servicios con precio entre min y max (inclusive), en cualquier nivel.
function serviciosEnRango(categoria, min, max) {
  const encontrados = [];
  recolectarEnRango(categoria, min, max, encontrados);
  return encontrados;
}

module.exports = {
  catalogo, contarServicios, listarCatalogo, profundidad,
  buscarServicio, rutaDeServicio, precioPaquete, serviciosEnRango,
};