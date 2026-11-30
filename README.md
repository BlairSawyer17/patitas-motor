# Patitas · motor de historiales y atención

Motor de historiales clínicos y atención para la clínica veterinaria **Patitas**. Registra las atenciones de cada mascota en orden cronológico, organiza la sala de espera dando prioridad a las urgencias, permite deshacer y rehacer los errores de registro y consulta el catálogo de servicios con su jerarquía, rutas y precios de paquete.

Todas las estructuras (lista enlazada, cola y pila) están implementadas **desde cero con nodos**, sin librerías externas.

Versión: **v1.0**

## Qué puede hacer

- **Historiales:** cada mascota tiene una lista enlazada de atenciones (fecha, motivo, veterinario, costo), con costo total y última vacunación.
- **Sala de espera con prioridad:** las urgencias se atienden antes que las consultas generales; entre urgencias, y entre consultas generales, se respeta el orden de llegada.
- **Simulación de una mañana:** un solo consultorio, 20 minutos por atención; calcula la hora de atención y la espera de cada mascota y los promedios por tipo.
- **Deshacer y rehacer:** corrige un registro equivocado; si se hace una acción nueva, ya no se puede rehacer lo anterior.
- **Catálogo de servicios:** categorías y subcategorías a cualquier profundidad; cuenta servicios, calcula la profundidad, busca un servicio con su ruta completa (por ejemplo Patitas › Cirugías › Esterilización › Gata), filtra por rango de precio y calcula el precio de un paquete con 10 % de descuento.

## Requisitos

[Node.js](https://nodejs.org) 16 o superior. No hay dependencias: no hace falta `npm install`.

## Cómo ejecutarlo desde cero

```bash
git clone https://github.com/TU_USUARIO/patitas-motor.git
cd patitas-motor

node demo.js            # demostración completa, con cinco secciones
node pruebas/todo.js    # pruebas finales: muestra OK o FALLA por cada una
```

### La demostración (`node demo.js`)

1. Catálogo de servicios con su jerarquía.
2. Simulación de la mañana con urgencias (orden, horas de atención y esperas).
3. Corrección de un error de registro con deshacer y rehacer.
4. Historiales finales de las mascotas atendidas.
5. Búsqueda de un servicio con su ruta y el precio de su paquete.

### Las pruebas

`node pruebas/todo.js` agrupa las pruebas por estructura (al menos un caso normal y uno borde de cada una). Termina con código 0 si todo está en OK y con código 1 si alguna falla. Hay además scripts de pruebas y mediciones más detalladas:

```bash
node pruebas/lista.js   # lista enlazada: inserción, recorrido, buscar, insertar y eliminar (casos borde)
node pruebas/cola.js    # cola FIFO y medición con 100.000 turnos contra un arreglo (push/shift)
node pruebas/nodos.js   # nodos enlazados a mano
node src/reporte.js     # reporte de historiales (Lola, Toby y Mía)
node src/simulacion.js  # simulación de la mañana del sábado, sin las demás secciones de la demo
```

## Estructura del proyecto

```
patitas-motor/
├── demo.js                    # demostración completa (cinco secciones)
├── src/
│   ├── estructuras/           # estructuras de datos genéricas
│   │   ├── Nodo.js            #   dato + siguiente
│   │   ├── ListaEnlazada.js   #   lista con cabeza y cola (+ operaciones recursivas)
│   │   ├── Cola.js            #   FIFO con frente y final
│   │   └── Pila.js            #   LIFO con tope
│   ├── dominio/               # lógica propia de la clínica
│   │   ├── RegistroClinico.js #   un historial (ListaEnlazada) por mascota, indexado en un Map
│   │   ├── Recepcion.js       #   dos colas: urgencias y generales
│   │   ├── Editor.js          #   deshacer y rehacer sobre el registro (dos pilas)
│   │   └── catalogo.js        #   catálogo de servicios y sus funciones recursivas
│   ├── reporte.js             # carga los datos digitalizados y genera el reporte de historiales
│   └── simulacion.js          # simulación de la mañana: llegadas, atención, historiales y corrección
├── pruebas/                   # todo.js (pruebas finales) y scripts de pruebas por estructura
├── bitacora.md                # diseño, dibujos, mediciones y aprendizajes de cada MiniReto
└── README.md
```

Las dependencias van en un solo sentido: `dominio/` usa `estructuras/`, y `reporte.js`, `simulacion.js` y `demo.js` usan `dominio/`. Las estructuras no conocen nada de la clínica.

## Estructuras implementadas y su uso en Patitas

| Estructura | Principio | Uso en Patitas | Por qué esa estructura |
|---|---|---|---|
| `ListaEnlazada` | Secuencial | Historial clínico de cada mascota | Las atenciones nuevas se agregan al final en O(1), las antiguas se digitalizan al inicio y las correcciones se insertan o eliminan en cualquier punto sin mover el resto |
| `Cola` | FIFO | Sala de espera (una cola de urgencias y otra de generales) | Quien llega primero se atiende primero; desencolar es O(1), a diferencia de `shift()` en un arreglo, que es O(n) |
| `Pila` | LIFO | Pilas de deshacer y de rehacer | Lo último que se hizo es lo primero que se revierte |
| `Map` (en `RegistroClinico`) | Acceso por clave | Encontrar el historial de una mascota por su nombre | Búsqueda por nombre en O(1) promedio |
| Catálogo anidado + recursión | Árbol (categorías dentro de categorías) | Jerarquía de servicios, rutas y paquetes | La estructura es recursiva, así que el código recursivo no cambia aunque se agreguen niveles |

Las clases `RegistroClinico`, `Recepcion` y `Editor` **componen** estas estructuras: el registro tiene un `Map` de listas, la recepción tiene dos colas y el editor tiene un registro y dos pilas.

## Operaciones y complejidad

`n` = elementos de la estructura (nodos, turnos, o categorías + servicios en el catálogo) · `p` = profundidad del catálogo.

| Estructura | Operación | Tiempo | Memoria extra |
|---|---|---|---|
| `Nodo` | crear | O(1) | O(1) |
| `ListaEnlazada` | `agregarAlInicio`, `agregarAlFinal` | **O(1)** | O(1) |
| | `estaVacia`, `obtenerTamanio` | O(1) | O(1) |
| | `recorrer`, `aArreglo` | O(n) | O(1) · `aArreglo` O(n) |
| | `buscar` | O(n) peor caso | O(1) |
| | `insertarDespuesDe` | O(n) (O(1) una vez ubicado el nodo) | O(1) |
| | `eliminar` | O(n) peor caso (O(1) si es la cabeza) | O(1) |
| | `tamanioRecursivo`, `costoTotalRecursivo`, `buscarRecursivo`, `imprimirAlReves` | O(n) | **O(n)** (pila de llamadas; falla con ~10.000 nodos) |
| `Cola` | `encolar`, `desencolar`, `verFrente`, `estaVacia`, `tamanio` | **O(1)** | O(1) |
| `Pila` | `apilar`, `desapilar`, `verTope`, `estaVacia`, `tamanio` | **O(1)** | O(1) |
| `RegistroClinico` | `registrarAtencion`, `obtenerHistorial` | O(1) promedio | O(1) |
| | `costoTotal`, `ultimaVacunacion` | O(n) (n = atenciones de la mascota) | O(1) |
| `Recepcion` | `registrarLlegada`, `llamarSiguiente`, `cantidadEsperando` | O(1) | O(1) |
| `Editor` | `agregar` | O(1) | O(1) |
| | `eliminar` | O(n) | O(1) |
| | `deshacer`, `rehacer` | O(n) peor caso (la pila es O(1); revertir toca la lista) | O(1) |
| Catálogo | `contarServicios`, `listarCatalogo`, `profundidad` | O(n) | O(p) |
| | `buscarServicio`, `rutaDeServicio` | O(n) peor caso; se detienen al encontrar | O(p) |
| | `precioPaquete` | O(n) | O(p) |
| | `serviciosEnRango` | O(n) | O(p) + los resultados |

Los dibujos de referencias, las mediciones (por ejemplo, 100.000 turnos en cola contra arreglo, o el desbordamiento de pila con 100.000 nodos) y el razonamiento de cada decisión están en [`bitacora.md`](bitacora.md).

## Para continuar el proyecto

- **Dónde agregar qué:** una estructura genérica nueva va en `src/estructuras/`; algo que solo tiene sentido en la clínica (nuevas reglas, nuevos reportes) va en `src/dominio/`.
- **Convención de pruebas:** cada estructura o clase de dominio debe tener en `pruebas/todo.js` al menos un caso normal y uno borde.
- **Datos:** los historiales iniciales están en `src/reporte.js` y las llegadas de la simulación en `src/simulacion.js`. Las atenciones de la simulación se registran con fecha `28/11`, veterinario "Sin asignar" y costo $0 (constantes al inicio de `simulacion.js`).
- **Límites conocidos:** `Editor.deshacer` es O(n) porque eliminar el último nodo de una lista simplemente enlazada exige recorrerla (una lista doblemente enlazada lo resolvería); `ultimaVacunacion` recorre todo el historial (un `buscarUltimo` o guardar la última vacunación al registrarla lo evitaría); las operaciones recursivas sobre listas se desbordan con ~10.000 nodos.