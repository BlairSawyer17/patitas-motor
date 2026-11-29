# patitas-motor

Motor de historiales y atención para la clínica veterinaria **Patitas**. Guarda las atenciones de cada mascota en orden cronológico, gestiona la sala de espera con prioridad para urgencias y permite deshacer y rehacer los errores de registro. Todas las estructuras (lista enlazada, cola y pila) están implementadas desde cero con nodos.

Versión actual: **v0.2**

## Qué hace

- **Historiales clínicos:** una lista enlazada de atenciones por mascota, con costo total y última vacunación.
- **Sala de espera con prioridad:** las urgencias se atienden antes que las consultas generales; dentro de cada tipo, quien llega primero es atendido primero.
- **Simulación de una mañana:** recorre el tiempo, atiende con un solo consultorio (20 minutos por atención) y calcula la espera de cada mascota y los promedios.
- **Deshacer y rehacer:** la recepcionista corrige un registro equivocado; una acción nueva invalida lo que se podía rehacer.
- **Seguridad:** llamar al siguiente con la sala vacía muestra un aviso y no falla.

## Cómo ejecutarlo

Requiere [Node.js](https://nodejs.org) (versión 16 o superior). No hay dependencias que instalar.

```bash
# Simulación completa de la mañana del sábado (atención, error de recepción corregido, historiales)
node src/simulacion.js

# Reporte de historiales clínicos (Lola, Toby y Mía)
node src/reporte.js

# Pruebas
node pruebas/lista.js    # lista enlazada: inserción, recorrido, buscar, insertar y eliminar (casos borde)
node pruebas/cola.js     # cola FIFO + medición con 100.000 turnos contra un arreglo (push/shift)
node pruebas/nodos.js    # demostración de nodos enlazados a mano
```

## Estructura del proyecto

```
patitas-motor/
├── src/
│   ├── Nodo.js              # nodo: dato + siguiente
│   ├── ListaEnlazada.js     # lista simplemente enlazada con cabeza y cola
│   ├── Cola.js              # cola FIFO con frente y final
│   ├── Pila.js              # pila LIFO con tope
│   ├── RegistroClinico.js   # un historial (ListaEnlazada) por mascota, indexado en un Map
│   ├── Recepcion.js         # dos colas (urgencias y generales) con prioridad
│   ├── Editor.js            # deshacer y rehacer sobre el registro, con dos pilas
│   ├── reporte.js           # carga los datos digitalizados y genera el reporte de historiales
│   └── simulacion.js        # simulación de la mañana: llegadas, atención, historiales y corrección
├── pruebas/                 # nodos.js, lista.js y cola.js (usan assert de Node)
├── bitacora.md              # dibujos, mediciones, análisis de complejidad y aprendizajes
└── README.md
```

## Estructuras de datos

| Estructura | Principio | Uso en Patitas | Operaciones principales |
|---|---|---|---|
| `ListaEnlazada` | Secuencial | Historial de cada mascota | Agregar al inicio/final O(1) · buscar, insertar después de, eliminar O(n) |
| `Cola` | FIFO | Sala de espera | Encolar y desencolar O(1) |
| `Pila` | LIFO | Deshacer y rehacer | Apilar y desapilar O(1) |
| `RegistroClinico` | `Map` + listas | Todos los historiales | Registrar atención O(1) |
| `Recepcion` | Dos colas con prioridad | Política de urgencias | Registrar llegada y llamar al siguiente O(1) |
| `Editor` | Dos pilas sobre el registro | Corregir errores | Agregar O(1) · deshacer/rehacer O(n) por la lista |

El análisis completo (dibujos de referencias, comparaciones con arreglos, mediciones y trazas) está en [`bitacora.md`](bitacora.md).

## Resultado esperado de la simulación

Orden de atención: Toby, Luna, Kira, Rocky, Max, Simón, Nala. Espera promedio: urgencias 8,33 min, generales 58,75 min. Las siete atenciones quedan en el historial correcto después de corregir el error de registro.