---
curso: Mecánica de Rocas
tema: Círculo de Mohr y esfuerzos
fecha: 2026-11-14
tipo: apunte
estado: por-repasar
prioridad: alta
cssclasses:
  - dos-columnas
tags:
  - apunte
  - mecanica-de-rocas
---

# Círculo de Mohr y esfuerzos

**Resumen.** El círculo de Mohr representa gráficamente el estado de esfuerzos en un punto. Con los esfuerzos principales $\sigma_1$ y $\sigma_3$ se obtienen el esfuerzo normal y el esfuerzo de corte sobre cualquier plano. Combinado con la envolvente de Mohr-Coulomb, permite saber si la roca falla.
**Palabras clave:** esfuerzo normal · esfuerzo de corte · círculo de Mohr · Mohr-Coulomb · ángulo de fricción

## 1. Introducción

Una excavación cambia el estado de esfuerzos de la roca. El objetivo es calcular los esfuerzos sobre un plano de orientación $\theta$ y comparar con la resistencia del macizo.

## 2. Marco teórico

**Esfuerzo de corte.** Esfuerzo que actúa paralelo a una superficie e intenta que una parte del material se deslice respecto a otra: $\tau = F/A$.

**Círculo de Mohr.** Herramienta gráfica para representar y comparar distintos estados de esfuerzos en el espacio $(\sigma, \tau)$.

| Caso | Esfuerzos principales |
| ---- | --------------------- |
| Tensión triaxial | $\sigma_3 < \sigma_1 < 0$ |
| Tensión uniaxial | $\sigma_3 < 0,\ \sigma_1 = 0$ |
| Compresión uniaxial | $\sigma_1 > 0,\ \sigma_3 = 0$ |
| Compresión triaxial | $\sigma_1 > \sigma_3 > 0$ |
| Corte puro | $\sigma_1 = -\sigma_3$ |

## 3. Formulación

> [!formula] Esfuerzos sobre un plano (1)
> $$
> \sigma_n = \tfrac{1}{2}(\sigma_1+\sigma_3) + \tfrac{1}{2}(\sigma_1-\sigma_3)\cos 2\theta
> $$
> $$
> \tau = \tfrac{1}{2}(\sigma_1-\sigma_3)\sin 2\theta
> $$

> [!formula] Criterio de Mohr-Coulomb (2)
> $$
> |\tau| = \tau_0 + \mu\,\sigma_n, \qquad \mu = \tan\phi
> $$
> Donde $\tau_0$ = cohesión, $\mu$ = coeficiente de fricción, $\phi$ = ángulo de fricción interna.

En la falla, el ángulo del plano cumple $2\beta = 90^\circ + \phi$, es decir $\beta = 45^\circ + \phi/2$.

## 4. Ejemplo resuelto

**Plano a 30°.**
**Datos:** $\sigma_1 = 10$ MPa, $\sigma_3 = 2$ MPa, $\theta = 30^\circ$.

**Esfuerzo normal:**

$$
\sigma_n = \tfrac{1}{2}(10+2) + \tfrac{1}{2}(10-2)\cos 60^\circ = 8\ \text{MPa}
$$

**Esfuerzo de corte:**

$$
\tau = \tfrac{1}{2}(10-2)\sin 60^\circ \approx 3{,}46\ \text{MPa}
$$

![[mohr_s1-10_s3-2_t30.svg]]
*Figura 1. Círculo de Mohr para σ₁ = 10 MPa, σ₃ = 2 MPa y θ = 30°.*
<!-- figura: mohr.py --s1 10 --s3 2 --theta 30 | datos: σ1=10, σ3=2, θ=30°, centro=6, radio=4, σn=8, τ=3,46 -->


## 5. Discusión

**Ojo:** el centro del círculo está en $(\sigma_1+\sigma_3)/2$ y el radio es $(\sigma_1-\sigma_3)/2$. En el caso hidrostático $\sigma_1=\sigma_3$ el radio es 0 y el círculo es un punto.

## 6. Conclusiones

- Con $\sigma_1$ y $\sigma_3$ se conoce el estado de esfuerzos en cualquier plano.
- La roca falla cuando el círculo toca la envolvente de Mohr-Coulomb.

## Preguntas para repasar

- ¿Qué ángulo de plano de falla se espera si $\phi = 30^\circ$?

## Referencias

- Apuntes de clase, Mecánica de Rocas II (2026).
