# Anatomía minera

Skill para Antigravity y Claude Code que dibuja métodos de explotación minera como maquetas isométricas interactivas: corte de la labor, roca, mineral, sostenimiento, relleno y transporte, animando el ciclo de minado con números que salen de un modelo.

Derivada de [Anatomy](https://github.com/wheresryan22/anatomy) (MIT, ver `LICENSE`).

## Instalar

Descomprime la carpeta `anatomia-minera` en:

| Agente | Para todos tus proyectos | Solo para un proyecto |
|---|---|---|
| Antigravity | `~/.gemini/antigravity/skills/anatomia-minera` | `.agents/skills/anatomia-minera` |
| Claude Code | `~/.claude/skills/anatomia-minera` | `.claude/skills/anatomia-minera` |

Necesita Node.js 20.10 o posterior; no hay nada que instalar con npm. Chrome o Chromium solo hace falta para las capturas de revisión y los PDF.

## Usar

```text
/anatomia-minera dibuja un tajeo por corte y relleno ascendente con relleno en pasta, tajadas de 3 m y veta de 6 m
```

Mientras más datos reales des (dimensiones, densidad, secuencia, equipos), más fiel sale la figura. Sin datos usa valores típicos y lo indica en el pie.

## Ejemplos incluidos

`examples/square-set-stoping/`: ábrelo directamente en el navegador (`square-set-stoping.html` o `square-set-stoping-light.html`), o reconstrúyelo con:

```sh
node examples/square-set-stoping/build.mjs          # tema oscuro
node examples/square-set-stoping/build.mjs --light  # tema claro
```

Los parámetros del método están en `examples/square-set-stoping/model.mjs`.

`examples/corte-relleno-simulador/`: **simulador** de corte y relleno ascendente. Abre `corte-relleno-simulador.html` (o la versión `-light`), mueve los parámetros (largo, potencia, altura de tajada, roca, densidad, barra, scoop, caudal de relleno, drenaje, horas por día) y reproduce el ciclo: perforación, voladura, ventilación, limpieza, sostenimiento y relleno, con tiempos, días y producción. Se reconstruye con `node examples/corte-relleno-simulador/build.mjs` (y `--light`). La guía para hacer simuladores de otros métodos está en `references/simulador.md`.

`examples/shrinkage-simulador/`: **simulador** de almacenamiento provisional (shrinkage) en veta angosta: corte por corte con stoper desde la carga, jalado del esponjamiento por los buzones, vaciado final y la proporción de mineral extraído frente al guardado. Abre `shrinkage-simulador.html` o reconstrúyelo con `node examples/shrinkage-simulador/build.mjs`.

`examples/sublevel-simulador/`: **simulador** de sublevel stoping con taladros largos en abanico (slot, perforación adelantada, voladura por anillos en todos los subniveles, carguío por estocadas y relleno final). Abre `sublevel-simulador.html` o reconstrúyelo con `node examples/sublevel-simulador/build.mjs`.
