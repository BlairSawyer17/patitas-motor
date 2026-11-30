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

---

## Sesión 5: cola FIFO con nodos

### Dibujo previo: estado de la cola con `frente` y `final`

Se encolan Lola, Toby y Mía, y luego se desencola una vez.

```
Cola nueva
  frente → null        final → null        cantidad = 0

encolar(Lola)   (cola vacía: el nodo es frente y final)
  frente → [Lola|null] ←── final             cantidad = 1

encolar(Toby)   (final.siguiente = nuevo; final = nuevo)
  frente → [Lola|●]──►[Toby|null] ←── final  cantidad = 2

encolar(Mía)
  frente → [Lola|●]──►[Toby|●]──►[Mía|null] ←── final     cantidad = 3

desencolar()  → devuelve Lola   (frente = frente.siguiente)
  frente → [Toby|●]──►[Mía|null] ←── final   cantidad = 2
           [Lola] queda fuera: nadie la apunta (se limpia su enlace)
```

Qué cambia en cada operación:

| Operación | Referencias que cambian | `frente` | `final` |
|---|---|---|---|
| `encolar` en cola vacía | frente, final | = nuevo | = nuevo |
| `encolar` con elementos | `final.siguiente`, final | no cambia | = nuevo |
| `desencolar` con varios | frente | = frente.siguiente | no cambia |
| `desencolar` el último | frente, final | `null` | `null` |
| `desencolar` en cola vacía | nada | `null` | `null` (devuelve `null`) |

El caso delicado es desencolar el último elemento: si solo se mueve `frente`, `final` quedaría apuntando a un nodo que ya salió. Por eso, cuando `frente` queda en `null`, `final` también se pone en `null`.

### Medición: 100.000 turnos, `Cola` (nodos) vs arreglo (`push`/`shift`)

Cada turno es `{ mascota, tutor, horaLlegada, motivo }`. Se midió con `console.time` en `pruebas/cola.js` (Node 22). Tres corridas, en milisegundos:

| Operación | Corrida 1 | Corrida 2 | Corrida 3 |
|---|---|---|---|
| `Cola` (nodos) · encolar 100.000 | 23,5 | 26,7 | 34,6 |
| `Cola` (nodos) · desencolar 100.000 | 6,3 | 4,9 | 6,9 |
| Arreglo · `push` 100.000 | 7,2 | 6,4 | 5,3 |
| Arreglo · `shift` 100.000 | **829,6** | **818,7** | **869,7** |

Los tiempos exactos dependen de la máquina; lo que importa es la proporción. Desencolar los 100.000 turnos con `shift()` tardó unas **150 veces más** que con la `Cola`.

Prueba de escalamiento (desencolar todos los turnos, una sola corrida por tamaño):

| Turnos | `Cola` desencolar | Arreglo `shift` | `shift` vs tamaño anterior |
|---|---|---|---|
| 25.000 | 2,3 ms | 56,9 ms | |
| 50.000 | 5,8 ms | 254,5 ms | ×4,5 |
| 100.000 | 0,7 ms | 947,5 ms | ×3,7 |
| 200.000 | 1,4 ms | 3.445,5 ms | ×3,6 |

Al duplicar los turnos, el tiempo de `shift` se multiplica por cerca de 4; el de la `Cola` no crece de forma apreciable (los milisegundos sueltos son ruido de la medición). Eso es el comportamiento cuadrático esperado: n operaciones que cuestan O(n) cada una suman O(n²).

Una observación honesta: **encolar con nodos fue más lento que `push`** (24–35 ms contra 5–7 ms). Ambos son O(1), pero la cola crea un objeto `Nodo` por cada turno y el arreglo solo guarda la referencia en un bloque contiguo de memoria. Es el costo constante de los nodos. No cambia la complejidad, pero muestra que "O(1)" no significa "igual de rápido".

### Complejidad de cada operación

| Operación | `Cola` (nodos) | Arreglo (`push` / `shift`) |
|---|---|---|
| Encolar | **O(1)** | **O(1)** amortizado (`push`) |
| Desencolar | **O(1)** | **O(n)** (`shift`) |
| Ver el frente | **O(1)** | O(1) (`arr[0]`) |
| ¿Está vacía? | **O(1)** | O(1) (`arr.length === 0`) |
| Tamaño | **O(1)** | O(1) (`arr.length`) |

**Por qué `encolar` es O(1) en la cola:** la referencia `final` apunta directo al último nodo; basta enlazar el nuevo y mover `final`. No hay ciclo.

**Por qué `desencolar` es O(1) en la cola:** el elemento a sacar es el que apunta `frente`; se mueve `frente` al siguiente nodo y listo. Ningún otro nodo se toca.

**Por qué `shift()` es O(n):** un arreglo guarda sus elementos en posiciones consecutivas numeradas desde 0. Al sacar el elemento de la posición 0, los demás deben quedar en 0, 1, 2…, así que cada uno se corre una posición hacia adelante: n−1 movimientos por cada `shift()`. (Los motores de JavaScript tienen optimizaciones para arreglos pequeños, pero con 100.000 elementos el costo aparece, como muestra la medición.) La cola con nodos no mueve nada: "sacar" es cambiar una referencia.

**Conclusión:** para una sala de espera con decenas de turnos ambas servirían. La cola con nodos se justifica por el escalamiento: su costo por operación no depende de cuántos turnos haya, y el del arreglo sí.

---

## Sesión 6: recepción con prioridad y simulación del sábado

### Cálculo manual (antes de programar)

Horas en minutos desde las 0:00 (8:00 = 480). Cada atención dura 20 minutos, un solo consultorio. Regla: urgencias antes que generales; dentro de cada tipo, orden de llegada; solo se atiende a quien **ya llegó**. Si alguien llega justo en el minuto en que el consultorio queda libre, cuenta como ya llegado.

Llegadas:

| Mascota | Tipo | Llegada | Min |
|---|---|---|---|
| Toby | General | 8:00 | 480 |
| Max | General | 8:05 | 485 |
| Luna | Urgencia | 8:10 | 490 |
| Simón | General | 8:20 | 500 |
| Kira | Urgencia | 8:25 | 505 |
| Nala | General | 8:40 | 520 |
| Rocky | Urgencia | 9:00 | 540 |

Razonamiento, momento a momento (cada vez que el consultorio queda libre):

```
8:00 (480) Consultorio libre. Solo ha llegado Toby (G).
           Esperando: Toby.                       → atiende a TOBY, 8:00–8:20.
8:20 (500) Libre. Han llegado Max (G, 8:05), Luna (U, 8:10) y Simón (G, 8:20).
           Esperando: urgencias [Luna], generales [Max, Simón].
           Hay una urgencia                       → atiende a LUNA, 8:20–8:40.
8:40 (520) Libre. Llegaron Kira (U, 8:25) y Nala (G, 8:40).
           Urgencias [Kira], generales [Max, Simón, Nala].
           Hay una urgencia                       → atiende a KIRA, 8:40–9:00.
9:00 (540) Libre. Rocky (U) llega justo a las 9:00 → ya llegó.
           Urgencias [Rocky], generales [Max, Simón, Nala].
           Hay una urgencia                       → atiende a ROCKY, 9:00–9:20.
9:20 (560) Libre. Sin urgencias. Generales [Max, Simón, Nala] → MAX, 9:20–9:40.
9:40 (580) → SIMÓN, 9:40–10:00.
10:00 (600) → NALA, 10:00–10:20.
```

Resultado esperado:

| # | Mascota | Tipo | Llegada | Atención | Espera |
|---|---|---|---|---|---|
| 1 | Toby | General | 8:00 | 8:00 | 0 min |
| 2 | Luna | Urgencia | 8:10 | 8:20 | 10 min |
| 3 | Kira | Urgencia | 8:25 | 8:40 | 15 min |
| 4 | Rocky | Urgencia | 9:00 | 9:00 | 0 min |
| 5 | Max | General | 8:05 | 9:20 | 75 min |
| 6 | Simón | General | 8:20 | 9:40 | 80 min |
| 7 | Nala | General | 8:40 | 10:00 | 80 min |

Promedios esperados:
- Urgencias: (10 + 15 + 0) / 3 = 25 / 3 = **8,33 min**
- Generales: (0 + 75 + 80 + 80) / 4 = 235 / 4 = **58,75 min**

Dos observaciones: Toby fue atendido primero solo porque estaba solo a las 8:00 (nadie más había llegado); y Rocky, aunque es urgencia, no desplaza a nadie que esté en consulta: espera a que el consultorio quede libre, y como llegó justo a esa hora, no espera nada.

### Resultado del programa y comparación con el cálculo manual

`node src/simulacion.js`:

```
#  Mascota  Tipo      Llegada  Atención  Espera
1  Toby     General   8:00     8:00      0 min
2  Luna     Urgencia  8:10     8:20      10 min
3  Kira     Urgencia  8:25     8:40      15 min
4  Rocky    Urgencia  9:00     9:00      0 min
5  Max      General   8:05     9:20      75 min
6  Simón    General   8:20     9:40      80 min
7  Nala     General   8:40     10:00     80 min

Espera promedio urgencias: 8.33 min
Espera promedio generales: 58.75 min
Último paciente termina a las 10:20
```

| Dato | Cálculo manual | Programa | ¿Coincide? |
|---|---|---|---|
| Orden de atención | Toby, Luna, Kira, Rocky, Max, Simón, Nala | igual | Sí |
| Hora de inicio de cada mascota | 8:00, 8:20, 8:40, 9:00, 9:20, 9:40, 10:00 | igual | Sí |
| Esperas (min) | 0, 10, 15, 0, 75, 80, 80 | igual | Sí |
| Promedio urgencias | 8,33 | 8,33 | Sí |
| Promedio generales | 58,75 | 58,75 | Sí |

**El programa coincidió con el cálculo manual a la primera, así que no hay un error que documentar** (síntoma, hipótesis y corrección). Lo que sí se verificó con un script de comprobación aparte, escrito de forma independiente del código de la simulación: ninguna mascota se atiende antes de llegar, ninguna consulta general se atiende con una urgencia esperando, el orden de llegada se respeta dentro de cada tipo y las atenciones no se solapan. También se probaron una lista vacía y llegadas con huecos (consultorio ocioso) sin errores.

**Decisión de diseño que importa:** el caso de Rocky, que llega a las 9:00 en el mismo minuto en que el consultorio queda libre. El programa registra las llegadas con `horaLlegada <= reloj` (no `<`) *antes* de llamar al siguiente. Con `<`, Rocky no se vería a las 9:00 y el consultorio atendería a Max (general) con una urgencia ya en la puerta, violando la política.

### Complejidad
| Operación | Complejidad |
|---|---|
| `registrarLlegada` | O(1) |
| `llamarSiguiente` | O(1) |
| `simular` con n turnos | O(n): cada turno se encola y desencola una vez |

---

## Sesión 7: pila LIFO y deshacer/rehacer

### Decisión: `Pila` con nodos (no con arreglo)

Las dos opciones dan O(1) para apilar y desapilar, pero:

- **Nodos:** apilar y desapilar solo cambian la referencia `tope`; es O(1) en el **peor caso**. Reutiliza `Nodo`, igual que `Cola`, y el diseño queda simétrico.
- **Arreglo (`push`/`pop`):** también es rápido, pero `push` es O(1) solo **amortizado**: de vez en cuando el arreglo debe crecer y copiar todo. Para un "deshacer" que debe responder siempre al instante, y dado que el criterio pide O(1), se prefirió la garantía estricta de los nodos.
- **Costo de la decisión:** un objeto `Nodo` por elemento y menos localidad en memoria que un arreglo. Con las pocas decenas de acciones que hace una recepcionista, no se nota.

```
tope
  │
  ▼
[agregar C|●]──►[agregar B|●]──►[agregar A|null]      apilar = nuevo nodo al frente
                                                      desapilar = tope pasa al siguiente
```

### Diseño de las acciones reversibles

Cada acción es un objeto que dice qué se hizo y con qué datos se revierte:

| Acción | Objeto guardado | Para **deshacer** | Para **rehacer** |
|---|---|---|---|
| `agregar` | `{tipo, mascota, atencion}` | eliminar esa atención del historial | volver a agregarla al final |
| `eliminar` | `{tipo, mascota, atencion, despuesDe}` | reinsertar la atención en su lugar: al inicio si `despuesDe` es `null`, o después de `despuesDe` | volver a eliminarla |

Detalles importantes:
- `despuesDe` guarda qué atención estaba justo antes de la eliminada. Así deshacer la devuelve a su **posición exacta** (cabeza, intermedio o cola; `insertarDespuesDe` actualiza la cola si hace falta).
- Las atenciones se comparan por **identidad** (`===`), no por contenido: si hay dos atenciones idénticas, se revierte exactamente la que se hizo.
- Las pilas funcionan porque las acciones se revierten en orden inverso: cuando se deshace la acción *k*, el historial está exactamente como lo dejó esa acción.
- Regla de editor: `agregar` y `eliminar` vacían la pila de rehacer (se reemplaza por una pila nueva, O(1)). `deshacer` y `rehacer` **no** la vacían.
- `eliminar` sobre algo inexistente (o una mascota sin historial) devuelve `null` y **no** registra acción: no habría nada que deshacer.
- `deshacer()` y `rehacer()` con la pila vacía devuelven `null` sin error.

### Traza: estado de las dos pilas en los ocho pasos

Se usó la mascota Lola con tres atenciones A, B y C. Las pilas se leen de **tope a base** (el primer elemento es el que saldría primero).

| Paso | Acción | Historial de Lola | Pila deshacer (tope → base) | Pila rehacer (tope → base) |
|---|---|---|---|---|
| 1 | agregar A | A | agregar A | (vacía) |
| 2 | agregar B | A, B | agregar B → agregar A | (vacía) |
| 3 | eliminar A | B | eliminar A → agregar B → agregar A | (vacía) |
| 4 | deshacer | A, B | agregar B → agregar A | eliminar A |
| 5 | deshacer | A | agregar A | agregar B → eliminar A |
| 6 | rehacer | A, B | agregar B → agregar A | eliminar A |
| 7 | agregar C | A, B, C | agregar C → agregar B → agregar A | (vacía) |
| 8 | rehacer | A, B, C | agregar C → agregar B → agregar A | (vacía) |

Lectura de los pasos clave:
- **Paso 3 → 4:** deshacer la eliminación de A reinserta A *al inicio* (`despuesDe` era `null`): el historial vuelve a ser `A, B`, y la acción pasa a la pila de rehacer.
- **Paso 5:** el segundo deshacer revierte "agregar B" (quita B del final); la pila de rehacer ahora tiene dos acciones, con "agregar B" encima.
- **Paso 6:** rehacer solo reaplica la del tope ("agregar B"); "eliminar A" sigue pendiente en rehacer.
- **Paso 7:** `agregar C` es una acción nueva: la pila de rehacer queda **vacía**. "Eliminar A" ya no se puede rehacer.
- **Paso 8:** `rehacer` no tiene efecto (devuelve `null`): historial y pilas quedan idénticos al paso 7.

Verificado después de cada paso: el contenido del historial, ambas pilas y la integridad de la lista (`tamanio` igual a los nodos reales, `cola` es el último nodo y su `siguiente` es `null`). También se probó deshacer/rehacer con pilas vacías, deshacer la eliminación de la cabeza, de un nodo intermedio y de la cola, y atenciones idénticas.

### Complejidad

| Operación | Complejidad | Por qué |
|---|---|---|
| `Pila.apilar`, `desapilar`, `verTope`, `estaVacia`, `tamanio` | **O(1)** | solo cambian o leen `tope` y el contador; sin ciclos |
| `Editor.agregar` | O(1) | `agregarAlFinal` + un `apilar` + crear una pila vacía |
| `Editor.eliminar` | O(n) | recorre el historial (para guardar `despuesDe` y para eliminar) |
| `Editor.deshacer` / `rehacer` | O(n) peor caso | la `Pila` es O(1), pero revertir toca la `ListaEnlazada`: quitar un nodo o insertar después de otro requiere ubicarlo. Casos de O(1): reinsertar en la cabeza |

Una limitación conocida: deshacer un "agregar" cuesta O(n) porque eliminar el último nodo de una lista simplemente enlazada exige recorrerla hasta el penúltimo (ver sesión 3). El costo es irrelevante para historiales de decenas de atenciones; si fuera un problema, la solución sería una lista doblemente enlazada.

---

## Sesión 8: integración y versión v0.2

### Cómo encajan las piezas

```
llegadasSabado ──► Recepcion ──────────────► consultorio (reloj, 20 min por atención)
                   ├─ Cola urgencias  (FIFO)       │
                   └─ Cola generales  (FIFO)       │ atención terminada
                                                   ▼
                                               Editor ──► RegistroClinico ──► Map ──► ListaEnlazada (historial)
                                               ├─ Pila deshacer (LIFO)
                                               └─ Pila rehacer  (LIFO)
```

La simulación avanza por eventos. Cada vez que el consultorio queda libre: se registran las llegadas ya ocurridas, `Recepcion` llama al siguiente (urgencias primero), se calcula su espera y, al terminar la atención, el `Editor` la agrega al historial de la mascota.

### Error de la recepcionista y su corrección

Se simuló que la atención de **Kira** (herida en pata) se registra por error en el historial de **Luna**. El programa lo detecta con una comprobación: después de registrar, busca (con `buscar`) esa atención en el historial de la mascota que se atendió y no la encuentra. Entonces:

1. `editor.deshacer()` revierte el registro equivocado (la atención sale del historial de Luna y pasa a la pila de rehacer).
2. `editor.agregar('Kira', atencion)` registra la atención en el historial correcto, y como es una acción nueva **vacía la pila de rehacer**: el error ya no se puede "rehacer" por accidente.

Resultado: Luna conserva solo su propia atención (1), Kira queda con la suya (1), y la pila de deshacer termina con 7 acciones (las siete correctas) y la de rehacer con 0.

### Salida de `node src/simulacion.js`

```
=== Reporte de atención – mañana del sábado ===
#  Mascota  Tipo      Llegada  Atención  Espera
1  Toby     General   8:00     8:00      0 min
2  Luna     Urgencia  8:10     8:20      10 min
3  Kira     Urgencia  8:25     8:40      15 min
4  Rocky    Urgencia  9:00     9:00      0 min
5  Max      General   8:05     9:20      75 min
6  Simón    General   8:20     9:40      80 min
7  Nala     General   8:40     10:00     80 min

Espera promedio urgencias: 8.33 min
Espera promedio generales: 58.75 min
Último paciente termina a las 10:20

=== Incidente de recepción ===
- 9:00: la atención de Kira ("Herida en pata") quedó en el historial de Luna. Se corrige con deshacer y se registra en el historial correcto.
- Pila de deshacer: 7 acciones. Pila de rehacer: 0 (registrar la atención correcta vació lo que se podía rehacer).

=== Historial actualizado de las mascotas atendidas ===
Toby (4 atenciones)
  1. 10/01 | Consulta por cojera | Dr. Gómez | $60.000
  2. 12/01 | Radiografía de pata | Dr. Gómez | $120.000
  3. 05/04 | Vacunación anual | Dra. Ríos | $85.000
  4. 28/11 | Control de vacunas | Sin asignar | $0
Luna (1 atención)
  1. 28/11 | Intoxicación | Sin asignar | $0
Kira (1 atención)
  1. 28/11 | Herida en pata | Sin asignar | $0
Rocky (1 atención)
  1. 28/11 | Dificultad para respirar | Sin asignar | $0
Max (1 atención)
  1. 28/11 | Revisión de piel | Sin asignar | $0
Simón (1 atención)
  1. 28/11 | Corte de uñas | Sin asignar | $0
Nala (1 atención)
  1. 28/11 | Desparasitación | Sin asignar | $0

Verificación: 7 de 7 atenciones están en el historial correcto.

=== Fin de la mañana: ¿queda alguien en la sala? ===
Aviso: la sala de espera está vacía, no hay nadie a quien llamar.
```

### Casos borde cubiertos
- **Sala vacía:** `llamarConSeguridad` muestra el aviso "la sala de espera está vacía" y devuelve `null`; `Recepcion.llamarSiguiente` también devuelve `null` en vez de lanzar un error. Dentro de la simulación, si el consultorio queda libre y no hay nadie esperando, el reloj salta a la próxima llegada.
- **Llegada justo cuando el consultorio queda libre** (Rocky a las 9:00): cuenta como ya llegado (ver sesión 6).
- **Deshacer/rehacer con pilas vacías:** devuelven `null` sin error (ver sesión 7).
- **Tipo de turno desconocido:** `registrarLlegada` lanza un error explícito en lugar de colocar al paciente en una cola equivocada.

### Estructuras del motor (v0.2)

| Estructura | Principio | Uso en Patitas | Operaciones principales y complejidad |
|---|---|---|---|
| `Nodo` | Bloque básico (dato + enlace) | Pieza de la que se construyen lista, cola y pila | Crear un nodo: O(1) |
| `ListaEnlazada` (cabeza y cola) | Secuencial | Historial clínico de cada mascota, en orden cronológico | `agregarAlInicio`, `agregarAlFinal`, `estaVacia`, `obtenerTamanio`: **O(1)** · `recorrer`, `aArreglo`: O(n) · `buscar`, `insertarDespuesDe`, `eliminar`: O(n) peor caso (O(1) si el nodo es la cabeza) |
| `Cola` (frente y final) | **FIFO** | Sala de espera: una cola de urgencias y otra de generales | `encolar`, `desencolar`, `verFrente`, `estaVacia`, `tamanio`: **O(1)** |
| `Pila` (tope) | **LIFO** | Pilas de deshacer y de rehacer de la recepcionista | `apilar`, `desapilar`, `verTope`, `estaVacia`, `tamanio`: **O(1)** |
| `Map` (dentro de `RegistroClinico`) | Acceso por clave | Encontrar el historial de una mascota por su nombre | Obtener / insertar por clave: O(1) promedio |
| `RegistroClinico` | Composición: `Map` + una `ListaEnlazada` por mascota | Guarda todos los historiales | `registrarAtencion`: O(1) · `obtenerHistorial`: O(1) promedio · `costoTotal`, `ultimaVacunacion`: O(n) |
| `Recepcion` | Composición: dos `Cola` + prioridad | Política de urgencias antes que generales | `registrarLlegada`: O(1) · `llamarSiguiente`: O(1) |
| `Editor` | Composición: `RegistroClinico` + dos `Pila` | Corregir errores con deshacer y rehacer | `agregar`: O(1) · `eliminar`: O(n) · `deshacer`, `rehacer`: O(n) peor caso (por la lista; las pilas son O(1)) |

Qué estructura resuelve qué: **FIFO** cuando importa quién llegó primero (la sala de espera); **LIFO** cuando importa lo último que se hizo (deshacer); **secuencial** cuando importa el orden y hay que insertar o corregir en cualquier punto (el historial).

### Aprendizajes de esta versión
- Una estructura no es "mejor" en abstracto: la cola gana en la sala de espera porque nadie necesita acceder al turno número k, y la lista gana en el historial porque se agrega al final y se corrige en medio.
- La complejidad de una clase compuesta es la de la peor pieza que toca: `deshacer` es O(n) no por la `Pila` sino por la `ListaEnlazada` que revierte.
- Un control automático ("¿quedó en el historial de su mascota?") detecta errores de registro sin depender de que alguien los note.

---

## Sesión 9: catálogo de servicios y recursión

### Nota sobre los datos
El catálogo llegó con restos de etiquetas HTML pegadas dentro del código (`</code><br><code style=...>`), que lo hacían inválido como JavaScript. Se limpió y se reformateó con sangría; los nombres, precios y la anidación son los de la directora. Se comprobó que las llaves y corchetes cierran correctamente y que el catálogo original tiene **9 servicios**.

### Convención de profundidad
La raíz ("Patitas") cuenta como el nivel 1. Una categoría sin subcategorías tiene profundidad 1. Entonces el catálogo original tiene 3 niveles: Patitas › Consultas › Especializada.

### Diseño de cada función (antes de programar)

Toda función recursiva sobre el catálogo se piensa con tres preguntas: ¿cuándo me detengo? (caso base), ¿cómo hago el problema más pequeño? (reducción) y ¿cómo junto las respuestas? (combinación).

| Función | Caso base | Reducción | Combinación |
|---|---|---|---|
| `contarServicios(categoria)` | Categoría sin subcategorías: el `for...of` no itera y queda solo la cuenta de sus propios servicios (implícito) | Llamar a la misma función con cada subcategoría | **Sumar**: servicios propios + lo que devuelve cada subcategoría |
| `listarCatalogo(categoria, nivel)` | Categoría sin subcategorías: imprime su nombre y servicios y no hace más llamadas (implícito) | Llamar con cada subcategoría y `nivel + 1` | Ninguna: no devuelve nada; el **efecto** (imprimir) ocurre en orden: primero el nombre, luego servicios, luego subcategorías |
| `profundidad(categoria)` | Categoría sin subcategorías: el máximo de los hijos queda en 0 y la profundidad es 1 (implícito) | Llamar con cada subcategoría | **1 + máximo** de las profundidades de las subcategorías (no la suma: los niveles de ramas distintas no se acumulan) |

Ideas clave:
- Ninguna función necesita un `if` explícito para el caso base: cuando `subcategorias` es `[]`, el `for...of` simplemente no ejecuta ninguna llamada recursiva.
- La sangría de `listarCatalogo` es `" ".repeat(nivel * 2)`: el nivel viaja como parámetro y crece en cada llamada.
- No hay ciclos anidados de profundidad fija: hay un `for...of` por función, y la profundidad la maneja la recursión, así que el código no cambia si el catálogo gana niveles.

### Resultados con el catálogo original

| Llamada | Resultado |
|---|---|
| `contarServicios(catalogo)` | **9** |
| `profundidad(catalogo)` | **3** (Patitas › Consultas › Especializada) |
| `contarServicios(Cirugías)` | 3 |
| `profundidad(Vacunas)` (una categoría sin subcategorías) | 1 |

### Agregar una subcategoría sin cambiar el código

Se agregó "Oftalmología" (con el servicio "Consulta oftalmológica", $160.000) dentro de "Especializada", **solo editando los datos** de `src/catalogo.js`. Las tres funciones no se tocaron:

| Llamada | Antes | Después |
|---|---|---|
| `contarServicios(catalogo)` | 9 | **10** |
| `profundidad(catalogo)` | 3 | **4** |
| `contarServicios(Especializada)` | 2 | 3 |
| `profundidad(Especializada)` | 1 | 2 |
| `listarCatalogo(catalogo)` | no mostraba Oftalmología | muestra las dos líneas nuevas, con la sangría de un nivel más |

Por qué funciona: ninguna función "sabe" cuántos niveles hay. Cada una resuelve su categoría y delega las subcategorías a la misma función; un nivel más es una llamada recursiva más.

Salida de `listarCatalogo(catalogo)` con el catálogo actual:

```
Patitas
  Consultas
    - Consulta general: $60.000
    - Consulta a domicilio: $90.000
    Especializada
      - Dermatología: $110.000
      - Cardiología: $130.000
      Oftalmología
        - Consulta oftalmológica: $160.000
  Cirugías
    Esterilización
      - Gata: $280.000
      - Perra: $350.000
    Limpieza dental
      - Con anestesia: $150.000
  Vacunas
    - Rabia: $45.000
    - Triple felina: $85.000
```

(La sangría crece 2 espacios por nivel: `" ".repeat(nivel * 2)`.)

### Traza de la pila de llamadas: `contarServicios` sobre "Cirugías"

Cada `→` es una llamada que se **apila**; cada `←` es una que termina y se **desapila** devolviendo su valor a quien la llamó.

```
→ contarServicios("Cirugías")   pila: [Cirugías]
    total = 0 (sin servicios propios)
    → contarServicios("Esterilización")   pila: [Cirugías > Esterilización]
        total = 2 (servicios propios: Gata, Perra) · sin subcategorías: caso base
    ← devuelve 2   pila: [Cirugías]
    total = 0 + 2 = 2
    → contarServicios("Limpieza dental")   pila: [Cirugías > Limpieza dental]
        total = 1 (servicios propios: Con anestesia) · sin subcategorías: caso base
    ← devuelve 1   pila: [Cirugías]
    total = 2 + 1 = 3
← devuelve 3   pila: []

Resultado: 3   (profundidad máxima de la pila de llamadas: 2)
```

Cómo leerla:
- Primero se apila `Cirugías` (no tiene servicios propios: total 0). El `for...of` toma su primera subcategoría y apila `Esterilización`.
- `Esterilización` cuenta sus 2 servicios; como `subcategorias` es `[]`, el ciclo no itera: **caso base**. Devuelve 2 y se desapila; la pila vuelve a quedar solo con `Cirugías`.
- `Cirugías` suma 0 + 2 y sigue con su segunda subcategoría: apila `Limpieza dental`, que devuelve 1.
- `Cirugías` suma 2 + 1 = **3** y termina: la pila queda vacía.
- Nunca hay más de 2 llamadas apiladas a la vez: la pila crece con la **profundidad** del catálogo, no con el número de servicios.

### Complejidad (n = categorías + servicios; p = profundidad)

| Función | Tiempo | Memoria (pila de llamadas) |
|---|---|---|
| `contarServicios` | O(n): visita cada categoría una vez | O(p) |
| `listarCatalogo` | O(n) | O(p) |
| `profundidad` | O(c), c = número de categorías | O(p) |

Comprobación del criterio "sin ciclos anidados de profundidad fija": cada función tiene un solo `for...of` (anidación máxima de ciclos = 1); la profundidad la resuelve la recursión.

---

## Sesión 10: rutas, búsquedas y paquetes del catálogo

### Diseño de cada función (antes de programar)

| Función | Caso base | Reducción | Combinación |
|---|---|---|---|
| `buscarServicio(categoria, nombre)` | Si el servicio está entre los **servicios propios**, se devuelve. Si no hay subcategorías y no estaba, devuelve `null` (implícito: el ciclo no itera) | Buscar en cada subcategoría | **Retorno temprano:** si una subcategoría devuelve algo distinto de `null`, se devuelve de inmediato y no se sigue buscando; si devuelve `null`, se prueba la siguiente |
| `rutaDeServicio(categoria, nombre)` | Servicio entre los propios: devuelve `[categoria.nombre, servicio.nombre]`. Sin encontrarlo y sin subcategorías: `null` | Pedir la ruta a cada subcategoría | Si una subcategoría devuelve una ruta, **anteponerle** el nombre de esta categoría: `[categoria.nombre, ...resto]`. La ruta se arma al **volver** de la recursión, de adentro hacia afuera |
| `sumaServicios(categoria)` (auxiliar recursiva) | Sin subcategorías: suma de sus servicios propios | Sumar cada subcategoría | **Sumar** propios + resultados de las subcategorías. **Sin descuento** |
| `precioPaquete(categoria)` (principal) | — (no es recursiva) | Llama una sola vez a `sumaServicios` | Aplica el **10 % de descuento una sola vez**, al total |
| `serviciosEnRango(categoria, min, max)` (principal) + `recolectarEnRango` (auxiliar) | Sin subcategorías: revisa solo los propios | La auxiliar se llama con cada subcategoría y **el mismo arreglo acumulador** | **Acumular:** cada servicio con `min <= precio <= max` se agrega al arreglo compartido. La principal crea el arreglo y lo devuelve |

Decisiones:
- **Separar suma y descuento** es la clave de `precioPaquete`: la parte recursiva solo suma; el descuento es un paso final que no se repite.
- El descuento se calcula con enteros, `total * (100 - 10) / 100`, para evitar que los decimales de punto flotante ensucien el resultado.
- Los rangos son **inclusivos** (un servicio de exactamente `max` entra).
- Casos borde: servicio inexistente (`null`), categoría vacía (sin servicios ni subcategorías: paquete $0, rango `[]`, búsqueda `null`).

### Complejidad (n = categorías + servicios; p = profundidad)

| Función | Tiempo | Memoria (pila de llamadas) |
|---|---|---|
| `buscarServicio` | O(n) peor caso; se detiene al encontrarlo | O(p) |
| `rutaDeServicio` | O(n) peor caso; la ruta suma O(p) al construirse | O(p) |
| `precioPaquete` | O(n) | O(p) |
| `serviciosEnRango` | O(n): debe revisar todo el catálogo | O(p) más el arreglo con los resultados |

### Pruebas: un servicio del primer nivel, uno del más profundo y uno que no existe

| Caso | Nombre buscado | `buscarServicio` | `rutaDeServicio` |
|---|---|---|---|
| primer nivel (Vacunas) | `Rabia` | { Rabia, $45.000 } | Patitas › Vacunas › Rabia |
| más profundo (nivel 4) | `Consulta oftalmológica` | { Consulta oftalmológica, $160.000 } | Patitas › Consultas › Especializada › Oftalmología › Consulta oftalmológica |
| no existe | `Peluquería` | `null` | `null` |
| ejemplo de la guía | `Gata` | { Gata, $280.000 } | Patitas › Cirugías › Esterilización › Gata |

Casos borde también verificados: una categoría vacía (sin servicios ni subcategorías) devuelve `null` en las búsquedas, `$0` en el paquete y `[]` en el rango.

### `buscarServicio` se detiene al encontrar el servicio

Para comprobarlo se cuenta cuántas categorías entra a revisar la búsqueda (catálogo de 8 categorías):

| Servicio buscado | Categorías visitadas, en orden | Visitadas |
|---|---|---|
| `Dermatología` | Patitas › Consultas › Especializada | 3 de 8 |
| `Rabia` (casi al final) | Patitas › Consultas › Especializada › Oftalmología › Cirugías › Esterilización › Limpieza dental › Vacunas | 8 de 8 |
| `Peluquería` (no existe) | todas | 8 de 8 |

Buscar "Dermatología" nunca entra a Cirugías ni a Vacunas: el `return` temprano sube por la pila de llamadas y cierra la búsqueda. Solo cuando el servicio no existe se recorre todo el catálogo.

### `precioPaquete`

| Paquete | Suma de servicios | Con 10 % de descuento |
|---|---|---|
| Cirugías (280.000 + 350.000 + 150.000) | $780.000 | **$702.000** |
| Vacunas (45.000 + 85.000) | $130.000 | $117.000 |
| Catálogo completo | $1.460.000 | $1.314.000 |
| Categoría vacía | $0 | $0 |

### `serviciosEnRango(catalogo, 80000, 150000)`: cinco servicios

| Servicio | Precio | Categoría |
|---|---|---|
| Consulta a domicilio | $90.000 | Patitas › Consultas |
| Dermatología | $110.000 | Patitas › Consultas › Especializada |
| Cardiología | $130.000 | Patitas › Consultas › Especializada |
| Con anestesia | $150.000 | Patitas › Cirugías › Limpieza dental |
| Triple felina | $85.000 | Patitas › Vacunas |

Quedan fuera Consulta general ($60.000), Rabia ($45.000), Gata ($280.000), Perra ($350.000) y la consulta oftalmológica ($160.000). El límite es inclusivo: "Con anestesia" ($150.000) entra.

### El error más común: aplicar el descuento en cada llamada recursiva

Versión **incorrecta** (el descuento está dentro de la recursión):

```js
function paqueteIncorrecto(categoria) {
  let total = /* servicios propios */;
  for (const sub of categoria.subcategorias) total += paqueteIncorrecto(sub);
  return total * 0.9;   // ← se aplica en CADA llamada
}
```

Resultado con "Cirugías", paso a paso (cada `←` de la recursión descuenta otra vez):

| Llamada | Cálculo | Resultado |
|---|---|---|
| `paqueteIncorrecto(Esterilización)` | (280.000 + 350.000) × 0,9 = 630.000 × 0,9 | $567.000 |
| `paqueteIncorrecto(Limpieza dental)` | 150.000 × 0,9 | $135.000 |
| `paqueteIncorrecto(Cirugías)` | (0 + 567.000 + 135.000) × 0,9 = 702.000 × 0,9 | **$631.800** |
| Versión correcta | 780.000 × 0,9 (una sola vez) | **$702.000** |


Por qué es incorrecto:
- El paquete debía tener **10 %** de descuento ($78.000 sobre $780.000) y esta versión da **$148.200 (19 %)**: la clínica cobraría $70.200 de menos por cada paquete de Cirugías.
- Cada servicio recibe un descuento por **cada nivel que atraviesa** al subir. "Gata" está en Esterilización, dentro de Cirugías: queda en 280.000 × 0,9 × 0,9 = **$226.800** en vez de 252.000. Un servicio a más profundidad se descuenta aún más (0,9³, 0,9⁴…).
- Peor aún: el precio del paquete dependería de **cómo esté organizado** el catálogo. Si mañana se mueve "Gata" un nivel arriba o abajo, el mismo servicio costaría distinto. Con el catálogo completo la versión incorrecta da $1.075.356 en lugar de $1.314.000: $238.644 de diferencia.
- La regla de negocio ("10 % sobre el total") habla del **total**, así que el descuento es una operación sobre el resultado final, no sobre cada parte.

Corrección: **separar** la suma recursiva (`sumaServicios`, sin descuento) del descuento (`precioPaquete`, una sola vez al final).

---

## Sesión 11: recursión sobre la lista enlazada

### Idea del líder técnico
Una lista enlazada es **un nodo seguido de otra lista más pequeña**: `cabeza → (resto de la lista)`. Eso es exactamente la forma de un problema recursivo: se resuelve el nodo actual y se delega el resto a la misma función.

### Diseño de cada operación (antes de programar)

Cada método público llama a una función auxiliar que recibe un **nodo** (el nodo desde el cual se resuelve el resto de la lista).

| Operación | Caso base (nodo `null`) | Reducción | Combinación |
|---|---|---|---|
| `tamanioRecursivo()` → `_tamanioDesde(nodo)` | `null` → 0 | `_tamanioDesde(nodo.siguiente)` | 1 + tamaño del resto |
| `costoTotalRecursivo()` → `_costoDesde(nodo)` | `null` → 0 | `_costoDesde(nodo.siguiente)` | costo de este nodo + costo del resto |
| `buscarRecursivo(condicion)` → `_buscarDesde(nodo, condicion)` | `null` → `null` (no está) | `_buscarDesde(nodo.siguiente, condicion)` | **Retorno temprano:** si este nodo cumple la condición, devolver su dato sin seguir; si no, devolver lo que encuentre el resto |
| `imprimirAlReves()` → `_alRevesDesde(nodo)` | `null` → no hace nada | `_alRevesDesde(nodo.siguiente)` | **Imprimir DESPUÉS de la llamada recursiva**: primero se imprime el resto (lo más reciente) y al volver este nodo |

### Por qué la pila de llamadas imprime al revés sin ayuda

En una lista simplemente enlazada solo se puede avanzar (de cada nodo al siguiente), nunca retroceder. Para mostrar del último al primero hace falta "recordar" el camino de ida. Normalmente eso se haría con un arreglo o una pila explícita; con la recursión **lo hace la pila de llamadas**:

```
_alRevesDesde(Lola 02/02)        ← se apila; pendiente: imprimir 02/02 DESPUÉS
  _alRevesDesde(Lola 15/03)      ← se apila; pendiente: imprimir 15/03
    _alRevesDesde(Lola 20/05)    ← se apila; pendiente: imprimir 20/05
      _alRevesDesde(null)        ← caso base: no imprime, vuelve
    imprime 20/05                ← la última llamada pendiente se resuelve primero (LIFO)
  imprime 15/03
imprime 02/02
```

Cada llamada apilada guarda su nodo y lo que le falta por hacer ("imprimirme"). Como la pila es LIFO, las llamadas pendientes se resuelven en orden inverso al de la ida: la pila de llamadas **es** la pila explícita que no escribimos. La clave es la línea `console.log` colocada **después** de la llamada recursiva; si estuviera antes, imprimiría en orden normal.

### Verificación: recursivas vs iterativas con Lola, Toby y Mía

Se compararon con el historial de cada mascota (las iterativas son `recorrer` con un contador o acumulador, `obtenerTamanio()`, `costoTotal` del registro y `buscar`):

| Mascota | Tamaño (recursiva = iterativa) | Costo total (recursiva = iterativa) | `buscarRecursivo` de la última vacunación |
|---|---|---|---|
| Lola | 3 = 3 | $275.000 = $275.000 | 02/02 Vacunación anual (igual a la iterativa) |
| Toby | 3 = 3 | $265.000 = $265.000 | 05/04 Vacunación anual (igual a la iterativa) |
| Mía | 2 = 2 | $280.000 = $280.000 | null (igual a la iterativa) |

Las tres versiones coinciden en todos los casos, incluida la lista vacía (tamaño 0, costo 0, búsqueda `null`).

`imprimirAlReves()` sobre el historial de Lola (no se usó ningún arreglo ni pila explícita):

```
20/05 | Limpieza dental | Dra. Ríos | $150.000
15/03 | Control de peso | Dr. Gómez | $40.000
02/02 | Vacunación anual | Dra. Ríos | $85.000
```

Se verificó además, para las tres mascotas, que la salida es exactamente el historial en orden inverso (`aArreglo().reverse()`).

### Experimento: 100.000 atenciones

Se generó una lista con 100.000 atenciones y se llamó a los métodos recursivos:

```
tamanio (contador): 100000 | tamaño iterativo: 100000 | costo iterativo: 100000000
tamanioRecursivo     → RangeError: Maximum call stack size exceeded
costoTotalRecursivo  → RangeError: Maximum call stack size exceeded
buscarRecursivo (busca el último) → RangeError: Maximum call stack size exceeded
```

**Qué pasó y por qué:** cada llamada recursiva queda **apilada** en la pila de llamadas hasta que la llamada del nodo siguiente termine: `_tamanioDesde` no puede devolver `1 + ...` hasta conocer el resultado del resto. Con n nodos hay n llamadas pendientes a la vez, es decir, **memoria O(n)**. La pila de llamadas tiene un tamaño fijo (≈ 1 MB en Node por defecto) y 100.000 llamadas no caben: JavaScript lanza `RangeError`. Las versiones iterativas recorren los mismos 100.000 nodos con memoria O(1) y sin problema.

Detalles medidos (Node 22):
- **Límite:** en tres corridas, la recursión sobre `tamanioRecursivo` falló al pasar de unos **10.200 a 13.300 nodos** (el valor exacto cambia según el estado del motor). A ojo, cada llamada apilada cuesta del orden de 75 a 100 bytes de pila.
- **El tamaño de la lista no es el problema, la recursión sí:** el mismo historial de 100.000 atenciones se recorre bien con un ciclo.
- **¿Subir la pila lo arregla?** No es una solución. Con `node --stack-size=4000` siguió fallando y con `node --stack-size=30000` el proceso se cayó con *Segmentation fault* (código 139), porque la pila del sistema operativo es más pequeña que lo que se le pidió a V8. Es un parche frágil, no un diseño.
- **`buscarRecursivo` solo apila hasta el nodo donde encuentra el dato:** buscar algo en el nodo 100 usa 100 llamadas, aunque la lista tenga 100.000. En el experimento se buscó el último para el peor caso.
- JavaScript no hace optimización de "llamada en cola", así que aunque `buscarRecursivo` termine con un `return` de la llamada recursiva, igual se apila.

### Tiempo con un tamaño seguro (5.000 nodos)

Microsegundos por llamada (promedio de 2.000 llamadas; valores de la máquina de prueba, dos corridas):

| Operación | Iterativa | Recursiva |
|---|---|---|
| Tamaño | 10,4 a 10,9 µs | 81,7 a 91,3 µs |
| Costo total | 12,5 a 14,1 µs | 91,5 a 100,5 µs |
| Buscar (el último nodo) | 29,4 a 38,5 µs | 105,7 a 109,4 µs |

Ambas son O(n), pero la recursiva es entre 3 y 8 veces más lenta: crear y destruir una llamada por nodo cuesta más que avanzar un puntero en un ciclo. Es un factor constante, no un cambio de complejidad.

### Tabla de complejidad: iterativa vs recursiva (n = nodos de la lista)

| Operación | Iterativa: tiempo | Iterativa: memoria | Recursiva: tiempo | Recursiva: memoria |
|---|---|---|---|---|
| Tamaño | O(n) recorriendo (**O(1)** con el contador `tamanio`) | O(1) | O(n) | **O(n)** (pila de llamadas) |
| Costo total | O(n) | O(1) | O(n) | **O(n)** |
| Buscar | O(n) peor caso | O(1) | O(n) peor caso | **O(k)** si lo encuentra en el nodo k; O(n) peor caso |
| Imprimir al revés | O(n) | **O(n)** con un arreglo o pila explícita (O(1) invirtiendo la lista dos veces, pero la modifica temporalmente) | O(n) | **O(n)** (pila de llamadas) |

### Decisión: qué versión es la oficial en el motor

| Operación | Versión oficial | Justificación |
|---|---|---|
| Tamaño | **`obtenerTamanio()`** (contador, O(1)) | Ni iterativa ni recursiva: el contador evita recorrer. `tamanioRecursivo` queda solo como ejercicio y demostración del límite de la pila |
| Costo total | **Iterativa** (`recorrer`, como `RegistroClinico.costoTotal`) | Mismo tiempo asintótico, memoria O(1), unas 7 veces más rápida y sin riesgo de `RangeError` |
| Buscar | **Iterativa** (`buscar`) | Igual: memoria O(1), más rápida y segura. Un historial muy largo no debe poder tumbar el sistema |
| Imprimir al revés | **Recursiva** (`imprimirAlReves`) | Es el caso donde la recursión se justifica: cualquier alternativa no destructiva necesita O(n) de memoria de todos modos (arreglo o pila), y la recursiva es la más corta y clara. Riesgo aceptado: falla pasados unos 10.000 atenciones por mascota, muy por encima de un historial real (decenas). Si algún día hiciera falta, se reemplaza por un arreglo con `reverse()` |

Regla general que me llevo: la recursión es excelente cuando la **estructura es recursiva** (el catálogo anidado, con profundidad pequeña); sobre una lista enlazada larga, cuya "profundidad" es su largo, el ciclo es más seguro y más rápido.

---

## Sesión 12: demostración final y versión v1.0

### Qué se hizo
- Se organizó `src/` en `estructuras/` (Nodo, ListaEnlazada, Cola, Pila) y `dominio/` (RegistroClinico, Recepcion, Editor, catálogo), con `git mv` para conservar el historial de cada archivo, y se corrigieron todas las rutas de `require`. Regla de dependencias: `dominio/` usa `estructuras/`, nunca al revés.
- `demo.js` muestra en un solo comando cinco secciones numeradas: catálogo con su jerarquía, simulación de la mañana con urgencias, corrección con deshacer y rehacer, historiales finales y búsqueda de un servicio con ruta y precio de paquete.
- `pruebas/todo.js` tiene 29 pruebas agrupadas por estructura, cada una con OK o FALLA, y termina con código 1 si alguna falla. Se comprobó que detecta errores rompiendo a propósito una copia del proyecto (se desactivó una línea de `Cola.desencolar` y se cambió el descuento del paquete): 7 pruebas pasaron a FALLA y el programa terminó con código 1.
- El README quedó como documentación del producto: qué hace, cómo ejecutarlo desde cero, la estructura de carpetas, qué estructura se usa para qué y la tabla completa de complejidades.

## Resumen de los 12 MiniRetos

| # | MiniReto | Qué construí | Estructura o técnica | Por qué |
|---|---|---|---|---|
| 1 | Nodos enlazados a mano | `Nodo`; atenciones de Lola enlazadas a mano, recorrido con `while`, costo total y un enlace perdido a propósito | Nodos y referencias | Entender que la lista es solo referencias: si se pierde un enlace, el resto queda inalcanzable |
| 2 | Lista con cabeza y cola | `ListaEnlazada` con `agregarAlInicio`, `agregarAlFinal`, `recorrer`, `aArreglo` | Lista simplemente enlazada con referencias a cabeza y cola | Agregar al final y al inicio en O(1) sin recorrer |
| 3 | Correcciones | `buscar`, `insertarDespuesDe`, `eliminar` con casos borde (cabeza, cola, lista vacía) | Recorrido con nodo anterior y actual | Corregir el historial sin dejarlo "cortado"; eliminar la cola exige recorrer porque cada nodo solo conoce al siguiente |
| 4 | Registro clínico v0.1 | `RegistroClinico`, reporte con totales y última vacunación, comparación lista vs arreglo | `Map` + una lista por mascota | El `Map` encuentra el historial por nombre en O(1); la lista guarda el orden cronológico |
| 5 | Cola | `Cola` con nodos; medición con 100.000 turnos | Cola FIFO con frente y final | Desencolar en O(1): `shift()` fue ~150 veces más lento con 100.000 turnos |
| 6 | Recepción con prioridad | `Recepcion` y simulación por eventos del sábado, verificada contra un cálculo manual | Dos colas FIFO (urgencias y generales) | Prioridad entre tipos y orden de llegada dentro de cada uno, sin ordenar nada |
| 7 | Pila y Editor | `Pila` con nodos y `Editor` con deshacer/rehacer | Dos pilas LIFO y acciones reversibles | Lo último que se hizo es lo primero que se revierte; una acción nueva vacía rehacer |
| 8 | Integración v0.2 | Simulación completa: atención, historiales, error corregido con deshacer | Composición de cola, pila, lista y `Map` | Probar que las piezas funcionan juntas con la mañana del sábado |
| 9 | Catálogo recursivo | `contarServicios`, `listarCatalogo`, `profundidad`; traza de pila de llamadas | Recursión sobre objetos anidados | La estructura es recursiva: el código no cambia al agregar niveles |
| 10 | Rutas, búsquedas y paquetes | `buscarServicio`, `rutaDeServicio`, `precioPaquete`, `serviciosEnRango` | Retorno temprano, rutas armadas al volver, función auxiliar separada del descuento | Hallar dónde está cada servicio y evitar el descuento repetido en cada llamada |
| 11 | Recursión en listas | Operaciones recursivas sobre `ListaEnlazada`, comparación con las iterativas y desbordamiento con 100.000 nodos | Recursión sobre nodos y pila de llamadas | Saber cuándo la recursión sirve y cuándo no: memoria O(n), `RangeError` y tiempo ~3 a 8 veces mayor |
| 12 | Demostración y v1.0 | Reorganización en carpetas, `demo.js`, `pruebas/todo.js`, README y esta bitácora | Módulos, pruebas automáticas OK/FALLA | Entregar algo que otra persona pueda ejecutar y continuar |

## Qué estructura elegí para cada problema y por qué

| Problema | Estructura elegida | Por qué | Alternativa descartada |
|---|---|---|---|
| Guardar las atenciones de una mascota en orden, con altas al final, altas antiguas al inicio y correcciones en medio | Lista enlazada con cabeza y cola | Insertar y quitar no mueve elementos; agregar en los extremos es O(1) | Arreglo: `unshift` y `shift` mueven todo (O(n)) |
| Encontrar el historial de una mascota por su nombre | `Map` | Búsqueda por clave en O(1) promedio | Recorrer una lista de mascotas: O(n) |
| Atender por orden de llegada | Cola (FIFO) | Encolar y desencolar en O(1) | Arreglo con `shift()`: O(n) por turno |
| Urgencias antes que consultas generales | Dos colas | La prioridad es "una cola entera antes que la otra"; cada una mantiene su orden de llegada | Una sola cola ordenada: habría que insertar en medio |
| Deshacer y rehacer | Dos pilas (LIFO) | Se revierte lo último que se hizo; la segunda pila guarda lo deshecho | Guardar copias completas del historial: mucha memoria |
| Catálogo con categorías dentro de categorías | Objetos anidados + funciones recursivas | La estructura es recursiva y la profundidad es pequeña (4 niveles) | Ciclos anidados: fijarían la profundidad en el código |
| Sumar, contar o buscar en un historial largo | Iteración | Memoria O(1), más rápida y sin riesgo de `RangeError` | Recursión: memoria O(n) y falla con ~10.000 nodos |
| Mostrar el historial del más reciente al más antiguo | Recursión (la pila de llamadas) | Es la forma más corta de recorrer al revés una lista simple sin arreglos; el historial de una mascota es corto | Arreglo auxiliar con `reverse()`: también O(n) de memoria |

### Lo que me llevo del proyecto
- **Elegir por el problema, no por la moda:** la cola ganó en la sala de espera, la lista en el historial y el arreglo (con `reverse()`) quedó como respaldo.
- **O(1) no significa "igual de rápido":** crear nodos fue más lento que `push`, pero escala mejor; la recursión y la iteración eran O(n) y aun así una era 8 veces más lenta.
- **La complejidad de una clase compuesta es la de su pieza más lenta:** `deshacer` es O(n) por la lista, no por la pila.
- **Las pruebas deben poder fallar:** se comprobó rompiendo código a propósito.
- **Los casos borde (vacío, un solo elemento, el último, inexistente) concentran los errores** y por eso están en cada grupo de `pruebas/todo.js`.

### Verificación de lanzamiento: clonar y ejecutar desde cero

Después del commit de lanzamiento se clonó el repositorio en una carpeta nueva (`git clone`) y, sin instalar nada, se ejecutó:

| Comando | Resultado |
|---|---|
| `node demo.js` | Las cinco secciones sin errores (código de salida 0). La salida es idéntica a la del proyecto original |
| `node pruebas/todo.js` | 29 OK, 0 FALLA (código de salida 0) |
| `node pruebas/lista.js`, `node pruebas/cola.js`, `node pruebas/nodos.js` | OK |
| `node src/reporte.js`, `node src/simulacion.js` | OK |

El clon contiene 12 commits (uno por MiniReto) y las etiquetas `v0.1`, `v0.2` y `v1.0`. Todo lo necesario para ejecutarlo está versionado: no depende de archivos locales ni de librerías externas.