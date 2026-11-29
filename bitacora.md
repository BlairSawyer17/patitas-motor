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
