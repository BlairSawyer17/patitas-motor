# patitas-motor

Motor de historiales clínicos para la clínica veterinaria **Patitas**. Guarda las atenciones de cada mascota en orden cronológico usando una **lista enlazada** implementada desde cero, y genera reportes por mascota (atenciones, costo total y última vacunación).

Versión actual: **v0.1**

## Cómo ejecutarlo

Requiere [Node.js](https://nodejs.org) (versión 16 o superior). No hay dependencias que instalar.

```bash
# Reporte de historiales (Lola, Toby y Mía)
node src/reporte.js

# Pruebas
node pruebas/lista.js           # lista enlazada: inserción, recorrido, buscar, insertar y eliminar (casos borde)
node pruebas/nodos.js           # demostración de nodos enlazados a mano
```

## Estructura del proyecto

```
patitas-motor/
├── src/
│   ├── Nodo.js              # nodo: dato + siguiente
│   ├── ListaEnlazada.js     # lista simplemente enlazada con cabeza y cola
│   ├── RegistroClinico.js   # un historial (ListaEnlazada) por mascota, indexado en un Map
│   └── reporte.js           # carga los datos digitalizados y genera el reporte
├── pruebas/                 # nodos.js y lista.js (usan assert de Node)
├── bitacora.md              # dibujos, análisis de complejidad y aprendizajes
└── README.md
```

## Estructuras de datos

- **`Nodo`**: guarda una atención (`fecha`, `motivo`, `veterinario`, `costo`) y una referencia al siguiente nodo.
- **`ListaEnlazada`**: mantiene `cabeza`, `cola` y `tamanio`.

  | Operación | Complejidad |
  |---|---|
  | `agregarAlInicio`, `agregarAlFinal` | O(1) |
  | `estaVacia`, `obtenerTamanio` | O(1) |
  | `recorrer`, `aArreglo` | O(n) |
  | `buscar`, `insertarDespuesDe`, `eliminar` | O(n) peor caso |

- **`RegistroClinico`**: compone una `ListaEnlazada` por mascota y las indexa en un `Map` (nombre → historial). Ofrece `registrarAtencion`, `obtenerHistorial`, `costoTotal` y `ultimaVacunacion`.

La comparación detallada con un arreglo está en [`bitacora.md`](bitacora.md).

## Resultado esperado

Costos totales: Lola $275.000 · Toby $265.000 · Mía $280.000.
