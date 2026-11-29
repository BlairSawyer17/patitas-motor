# Bitácora – patitas-motor

## Sesión 1: nodos enlazados a mano

### Diagrama de la cadena

```
cabeza
  │
  ▼
┌──────────────────────┐   ┌──────────────────────┐   ┌──────────────────────┐
│ dato: Vacunación     │   │ dato: Control peso   │   │ dato: Limpieza dental│
│  02/02 Dra. Ríos     │   │  15/03 Dr. Gómez     │   │  20/05 Dra. Ríos     │
│  $85.000             │   │  $40.000             │   │  $150.000            │
│ siguiente: ●─────────┼──►│ siguiente: ●─────────┼──►│ siguiente: null      │
└──────────────────────┘   └──────────────────────┘   └──────────────────────┘
```

Salida del recorrido completo:

```
1. 02/02 | Vacunación | Dra. Ríos | $85.000
2. 15/03 | Control de peso | Dr. Gómez | $40.000
3. 20/05 | Limpieza dental | Dra. Ríos | $150.000
Costo total: $275.000
```

El `while (actual !== null)` termina porque el último nodo tiene `siguiente = null`.

### Experimento: perder un enlace

Se asignó `cabeza.siguiente = null`:

```
cabeza
  │
  ▼
┌──────────────────┐
│ Vacunación       │
│ siguiente: null  │      ┌─────────────┐   ┌─────────────┐
└──────────────────┘      │ Control peso│──►│ Limpieza    │   (huérfanos: nadie los apunta
                          └─────────────┘   └─────────────┘    desde la cabeza)
```

Salida:

```
1. 02/02 | Vacunación | Dra. Ríos | $85.000
Costo total: $85.000
```

**Qué ocurre y por qué:** el recorrido solo puede avanzar siguiendo las flechas `siguiente`. Al cortar el primer enlace, el ciclo llega a la vacunación, ve `null` y se detiene creyendo que la lista terminó. Los otros dos nodos siguen existiendo en memoria, pero son inalcanzables desde `cabeza`, así que el historial se ve incompleto y el costo total sale mal ($85.000 en vez de $275.000), sin ningún error.

> Nota: en este script los nodos 2 y 3 siguen vivos porque las variables `nodo2` y `nodo3` aún los referencian. En una estructura real que solo guarda `cabeza`, quedarían sin ninguna referencia y JavaScript los eliminaría (recolector de basura): datos perdidos para siempre.

### Aprendizaje
La lista es tan fuerte como sus enlaces: cada `siguiente` es la única forma de llegar al resto. Hay que manejar con cuidado las asignaciones de enlaces.

---

## Sesión 2: lista enlazada con `cabeza`, `cola` y `tamanio`

### Dibujos previos: qué referencias cambian

Notación: `N(x)` = nodo con dato x. `cabeza`/`cola` son referencias de la lista; `tamanio` es un contador.

**Agregar al final**

```
CASO 1 · lista vacía, agregarAlFinal(A)
  antes:   cabeza → null          cola → null          tamanio = 0
  después: cabeza → N(A) ←── cola                      tamanio = 1
  Cambian: cabeza, cola, tamanio.  (el nodo nuevo es primero y último a la vez)

CASO 2 · un nodo, agregarAlFinal(B)
  antes:   cabeza → [A|null] ←── cola                  tamanio = 1
  después: cabeza → [A|●]──►[B|null] ←── cola          tamanio = 2
  Cambian: A.siguiente (cola.siguiente = nuevo), cola, tamanio.  cabeza NO cambia.

CASO 3 · varios nodos, agregarAlFinal(D)
  antes:   cabeza → [A]──►[B]──►[C|null] ←── cola      tamanio = 3
  después: cabeza → [A]──►[B]──►[C|●]──►[D|null] ←── cola   tamanio = 4
  Cambian: C.siguiente, cola, tamanio.  cabeza NO cambia. No hay que recorrer: cola ya apunta a C.
```

**Agregar al inicio**

```
CASO 4 · lista vacía, agregarAlInicio(A)
  antes:   cabeza → null          cola → null          tamanio = 0
  después: cabeza → N(A) ←── cola                      tamanio = 1
  Cambian: cabeza, cola, tamanio.

CASO 5 · un nodo, agregarAlInicio(Z)
  antes:   cabeza → [A|null] ←── cola                  tamanio = 1
  después: cabeza → [Z|●]──►[A|null] ←── cola          tamanio = 2
  Cambian: Z.siguiente (= cabeza anterior), cabeza, tamanio.  cola NO cambia.

CASO 6 · varios nodos, agregarAlInicio(Z)
  antes:   cabeza → [A]──►[B]──►[C|null] ←── cola      tamanio = 3
  después: cabeza → [Z|●]──►[A]──►[B]──►[C|null] ←── cola   tamanio = 4
  Cambian: Z.siguiente, cabeza, tamanio.  cola NO cambia.
```

Regla que se desprende: al agregar al final, `cabeza` solo cambia si la lista estaba vacía; al agregar al inicio, `cola` solo cambia si la lista estaba vacía. El orden de asignación importa: primero se enlaza el nodo nuevo y luego se mueve la referencia, para no perder la cadena.

### Complejidad (fase 1)

| Método | Complejidad | Por qué |
|---|---|---|
| `agregarAlFinal(dato)` | **O(1)** | `cola` apunta al último nodo; son 3-4 asignaciones, sin ciclo |
| `agregarAlInicio(dato)` | **O(1)** | `cabeza` apunta al primero; asignaciones fijas, sin ciclo |
| `recorrer(callback)` | O(n) | visita cada nodo una vez |
| `aArreglo()` | O(n) | recorre y copia cada dato |
| `estaVacia()` | O(1) | compara `tamanio` con 0 |
| `obtenerTamanio()` | O(1) | devuelve el contador, no cuenta nodos |

---

## Sesión 3: búsqueda, inserción intermedia y eliminación

### Dibujos previos: los tres casos de eliminación

El recorrido usa dos punteros: `anterior` (el nodo detrás) y `actual` (el que se evalúa). Para eliminar hay que "saltar" el nodo: `anterior.siguiente = actual.siguiente`.

```
CASO A · eliminar la CABEZA   (anterior === null)
  antes:   cabeza → [A]──►[B]──►[C|null] ←── cola
  después: cabeza → [B]──►[C|null] ←── cola            [A] queda suelto (se limpia su enlace)
  Cambian: cabeza = actual.siguiente, tamanio--.  cola NO cambia
  Borde:   si A era el único nodo, cabeza = null Y cola = null.

CASO B · eliminar un nodo INTERMEDIO
  antes:   cabeza → [A]──►[B]──►[C|null] ←── cola       eliminar B   (anterior = A, actual = B)
  después: cabeza → [A]──────────►[C|null] ←── cola
  Cambian: A.siguiente = B.siguiente, tamanio--.  cabeza y cola NO cambian

CASO C · eliminar la COLA   (actual === cola)
  antes:   cabeza → [A]──►[B]──►[C|null] ←── cola       eliminar C   (anterior = B, actual = C)
  después: cabeza → [A]──►[B|null] ←── cola
  Cambian: anterior(B).siguiente = null, cola = B, tamanio--.  cabeza NO cambia
  Nota: B.siguiente ya era C y debe pasar a null; si solo se moviera `cola` sin
  hacer anterior.siguiente = null, B seguiría apuntando al nodo eliminado.
```

**Insertar después de un nodo** (`insertarDespuesDe`):

```
  antes:   [A]──►[B]──►[C|null] ←── cola       insertar X después de B
  paso 1:  X.siguiente = B.siguiente           (X ──► C)
  paso 2:  B.siguiente = X                     (B ──► X)
  después: [A]──►[B]──►[X]──►[C|null] ←── cola
  Si B es la cola: X.siguiente = null y cola = X.
```

El orden importa: enlazar primero el nodo nuevo hacia adelante (paso 1) y solo después apuntar el anterior hacia él (paso 2). Si se invierte, se pierde el resto de la cadena, que es justo el "historial cortado" que la directora no quiere.

### Complejidad (fase 2) y resumen

| Método | Mejor caso | Peor caso | Por qué |
|---|---|---|---|
| `buscar(condicion)` | O(1) (está en la cabeza) | **O(n)** | recorre hasta encontrar o llegar al final |
| `insertarDespuesDe(condicion, dato)` | O(1) | **O(n)** | buscar el nodo es O(n); enlazar es O(1) |
| `eliminar(condicion)` | O(1) (cabeza) | **O(n)** | buscar con `anterior`/`actual` es O(n); desenlazar es O(1) |

Resumen de toda la clase: `agregarAlFinal` O(1), `agregarAlInicio` O(1), `recorrer` O(n), `aArreglo` O(n), `estaVacia` O(1), `obtenerTamanio` O(1).

### ¿Por qué eliminar la cola requiere recorrer la lista?

En una lista **simplemente enlazada** cada nodo solo conoce al siguiente, nunca al anterior. Para eliminar la cola hay que dejar la **nueva cola** (el penúltimo nodo) con `siguiente = null` y mover `cola` hacia él. Pero `cola` solo nos da el último nodo; no hay forma de preguntarle "¿quién te apunta?". La única manera de encontrar al penúltimo es partir de la cabeza y avanzar hasta el nodo cuyo `siguiente` es la cola: O(n). Por eso, aunque agregar al final es O(1), quitar del final es O(n). Una lista **doblemente enlazada** (cada nodo con `anterior`) lo resolvería en O(1) a cambio de un puntero extra por nodo.

### Casos borde probados
Eliminar en lista vacía · eliminar el único nodo · eliminar la cabeza · eliminar la cola · eliminar algo inexistente · insertar después de la cola (más intermedio, búsqueda y condición repetida).

---

## Sesión 4: registro clínico (v0.1)

### Diseño
`RegistroClinico` **compone** una `ListaEnlazada` por mascota y las indexa en un `Map` (nombre → historial). El `Map` resuelve "¿cuál es el historial de Toby?" en O(1) promedio; la lista resuelve el orden cronológico y las inserciones/correcciones.

```
RegistroClinico
 └─ historiales: Map
      ├─ "Lola" ─► cabeza → [02/02]──►[15/03]──►[20/05|null] ←── cola
      ├─ "Toby" ─► cabeza → [10/01]──►[12/01]──►[05/04|null] ←── cola
      └─ "Mía"  ─► cabeza → [18/02]──►[25/02|null] ←── cola
```

### Nota sobre "última vacunación" con `buscar`
`buscar` devuelve la **primera** coincidencia. Con una sola vacunación por mascota eso bastaría, pero con varias devolvería la más antigua. Por eso la condición que se le pasa recuerda la última atención que cumple y devuelve `false`, de modo que `buscar` recorre todo el historial y la respuesta queda en esa variable. Está probado con un caso de dos vacunas (devuelve la más reciente). Si esta consulta se vuelve frecuente, conviene agregar `buscarUltimo(condicion)` a la lista o guardar la última vacunación al registrarla.

### Tabla comparativa: ListaEnlazada (con `cabeza` y `cola`) vs arreglo

n = número de atenciones.

| Operación | ListaEnlazada | Arreglo | Explicación |
|---|---|---|---|
| Agregar al final | **O(1)** | **O(1)** amortizado | La lista usa `cola`. El arreglo (`push`) es O(1) casi siempre; ocasionalmente debe crecer y copiar todo. |
| Agregar al inicio | **O(1)** | **O(n)** | La lista solo cambia `cabeza`. El arreglo (`unshift`) debe correr todos los elementos una posición. |
| Acceder a la atención número k | **O(k)** ≈ O(n) | **O(1)** | La lista debe avanzar nodo por nodo desde la cabeza. El arreglo salta directo por índice. |
| Buscar (por condición) | **O(n)** | **O(n)** | Ambas revisan elemento por elemento en el peor caso. |
| Eliminar la primera (la cabeza) | **O(1)** | **O(n)** | La lista mueve `cabeza` al siguiente. El arreglo (`shift`) corre todos los elementos. |

Aclaraciones:
- "Eliminar la primera" se interpreta como eliminar la primera atención del historial (`eliminar(() => true)`, que cae en el caso cabeza y es O(1)). Eliminar el primer elemento que cumple una condición cualquiera es O(n) en ambas estructuras: buscarlo cuesta O(n) y en el arreglo además hay que correr elementos.
- La complejidad asintótica no cuenta todo: los arreglos usan memoria contigua y suelen ser más rápidos en la práctica para tamaños pequeños. Un historial veterinario tiene pocas decenas de atenciones, así que la diferencia real es mínima; la comparación importa para entender cómo escala cada estructura.

### Conclusión para Patitas
El historial crece por el final (atenciones nuevas) y recibe inserciones al inicio (digitalización de papel) y correcciones intermedias: casos donde la lista enlazada con `cola` es natural. Lo que la lista hace mal es el acceso por posición ("la atención número k"), y ese caso no es el principal aquí.
