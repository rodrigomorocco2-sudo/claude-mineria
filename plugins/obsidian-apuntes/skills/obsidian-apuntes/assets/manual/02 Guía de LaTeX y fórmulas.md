---
tipo: manual
tags:
  - manual
  - latex
---

# Guía de LaTeX y fórmulas

LaTeX es el lenguaje con el que se escriben las fórmulas. En Obsidian se escribe entre signos de dólar y se dibuja solo.

## Índice

- [[#Chuleta rápida]]
- [[#Cómo se escribe una fórmula]]
- [[#Reglas básicas]]
- [[#Letras griegas]]
- [[#Símbolos y operadores]]
- [[#Fracciones, raíces, sumas, límites e integrales]]
- [[#Derivadas y varias variables]]
- [[#Matrices y vectores]]
- [[#Sistemas y ecuaciones alineadas]]
- [[#Unidades y texto]]
- [[#Fórmulas de mis cursos]]
- [[#Errores comunes]]

## Chuleta rápida

| Quiero | Escribo | Se ve |
| ------ | ------- | ----- |
| Subíndice | `x_1` | $x_1$ |
| Subíndice largo | `\sigma_{xy}` | $\sigma_{xy}$ |
| Potencia | `x^2` | $x^2$ |
| Potencia larga | `x^{n+1}` | $x^{n+1}$ |
| Fracción | `\frac{a}{b}` | $\frac{a}{b}$ |
| Raíz | `\sqrt{x}` | $\sqrt{x}$ |
| Grados | `30^\circ` | $30^\circ$ |
| Multiplicar | `a \cdot b` | $a \cdot b$ |
| Aproximado | `\approx` | $\approx$ |
| Sigma, tau, theta | `\sigma \tau \theta` | $\sigma\ \tau\ \theta$ |
| Texto dentro | `\text{MPa}` | $\text{MPa}$ |
| Matriz | `\begin{bmatrix} a & b \\ c & d \end{bmatrix}` | $\begin{bmatrix} a & b \\ c & d \end{bmatrix}$ |

## Cómo se escribe una fórmula

**En una frase** (entre un `$` y otro):

```
El esfuerzo $\sigma_1 = 10$ MPa es el mayor.
```

El esfuerzo $\sigma_1 = 10$ MPa es el mayor.

**Centrada, en su propia línea** (entre `$$` y `$$`, cada uno en su línea):

```
$$
\tau = \tfrac{1}{2}(\sigma_1-\sigma_3)\sin 2\theta
$$
```

$$
\tau = \tfrac{1}{2}(\sigma_1-\sigma_3)\sin 2\theta
$$

**Numerar una ecuación:** añade `\tag{1}` al final.

```
$$
\sigma_v = \gamma z \tag{1}
$$
```

$$
\sigma_v = \gamma z \tag{1}
$$

**Regla de estilo:** las ecuaciones de los ejercicios van centradas (`$$`), nunca como texto corrido. Solo las fórmulas clave de la sección Formulación van dentro de un cuadro `[!formula]`.

## Reglas básicas

1. **Las llaves `{ }` agrupan.** `x^2` funciona, pero `x^10` da $x^10$ (solo el 1 sube). Lo correcto es `x^{10}` → $x^{10}$. Igual con subíndices: `\sigma_{xy}`.
2. **Los espacios no cuentan.** LaTeX decide el espacio. Para forzar uno: `\ ` (barra y espacio), `\,` (pequeño), `\;` (mediano), `\quad` (grande).
3. **Las letras van en cursiva** (como variables). El texto normal se escribe con `\text{...}`.
4. **Los comandos empiezan con barra** `\`. Después del comando, un espacio o una llave los separa de lo siguiente: `\sigma 1` o `\sigma_1`.
5. **Paréntesis grandes que se ajustan** a lo de adentro: `\left( ... \right)`.

$$
\left( \frac{a}{b} \right)^2 \quad \text{sin ajuste: } (\frac{a}{b})^2
$$

```
\left( \frac{a}{b} \right)^2
```

## Letras griegas

| Minúscula | Escribo | Mayúscula | Escribo |
| --------- | ------- | --------- | ------- |
| $\alpha$ | `\alpha` | | |
| $\beta$ | `\beta` | | |
| $\gamma$ | `\gamma` | $\Gamma$ | `\Gamma` |
| $\delta$ | `\delta` | $\Delta$ | `\Delta` |
| $\varepsilon$ | `\varepsilon` | | |
| $\theta$ | `\theta` | $\Theta$ | `\Theta` |
| $\lambda$ | `\lambda` | $\Lambda$ | `\Lambda` |
| $\mu$ | `\mu` | | |
| $\nu$ | `\nu` | | |
| $\pi$ | `\pi` | $\Pi$ | `\Pi` |
| $\rho$ | `\rho` | | |
| $\sigma$ | `\sigma` | $\Sigma$ | `\Sigma` |
| $\tau$ | `\tau` | | |
| $\phi$ | `\phi` | $\Phi$ | `\Phi` |
| $\omega$ | `\omega` | $\Omega$ | `\Omega` |

La regla: el nombre en inglés con barra delante. Si lo escribes con mayúscula inicial, sale la mayúscula.

## Símbolos y operadores

| Símbolo | Escribo | Símbolo | Escribo |
| ------- | ------- | ------- | ------- |
| $\leq$ | `\leq` | $\geq$ | `\geq` |
| $\neq$ | `\neq` | $\approx$ | `\approx` |
| $\pm$ | `\pm` | $\mp$ | `\mp` |
| $\cdot$ | `\cdot` | $\times$ | `\times` |
| $\infty$ | `\infty` | $\propto$ | `\propto` |
| $\rightarrow$ | `\rightarrow` | $\Rightarrow$ | `\Rightarrow` |
| $\sin$ | `\sin` | $\cos$ | `\cos` |
| $\tan$ | `\tan` | $\ln$ | `\ln` |
| $\log$ | `\log` | $\exp$ | `\exp` |
| $\Delta$ | `\Delta` | $\nabla$ | `\nabla` |
| $\partial$ | `\partial` | $\circ$ | `\circ` |
| $\ldots$ | `\ldots` | $\vdots$ | `\vdots` |

**Funciones como `\sin`, `\cos`, `\ln`:** escríbelas con barra para que salgan en letra normal, no en cursiva: `\sin 2\theta` → $\sin 2\theta$.

## Fracciones, raíces, sumas, límites e integrales

```
\frac{a}{b}                  fracción
\tfrac{1}{2}                 fracción pequeña (para dentro de una línea)
\sqrt{x}   \sqrt[3]{x}       raíz cuadrada y cúbica
\sum_{i=1}^{n} x_i           suma
\prod_{i=1}^{n} x_i          producto
\lim_{x \to 0} f(x)          límite
\int_a^b f(x)\,dx            integral definida
\int f(x)\,dx                integral indefinida
```

$$
\sum_{i=1}^{n} x_i \qquad \lim_{x \to 0} \frac{\sin x}{x} = 1 \qquad \int_a^b f(x)\,dx
$$

Un espacio fino `\,` antes del `dx` se ve mejor.

## Derivadas y varias variables

| Quiero | Escribo | Se ve |
| ------ | ------- | ----- |
| Derivada | `\frac{dy}{dx}` | $\frac{dy}{dx}$ |
| Derivada parcial | `\frac{\partial f}{\partial x}` | $\frac{\partial f}{\partial x}$ |
| Segunda parcial | `\frac{\partial^2 f}{\partial x \partial y}` | $\frac{\partial^2 f}{\partial x \partial y}$ |
| Gradiente | `\nabla f` | $\nabla f$ |
| Integral doble | `\iint_R f\,dA` | $\iint_R f\,dA$ |
| Integral triple | `\iiint_V f\,dV` | $\iiint_V f\,dV$ |
| Integral de línea cerrada | `\oint_C \vec{F}\cdot d\vec{r}` | $\oint_C \vec{F}\cdot d\vec{r}$ |

Gradiente completo:

```
\nabla f = \left( \frac{\partial f}{\partial x},\ \frac{\partial f}{\partial y},\ \frac{\partial f}{\partial z} \right)
```

$$
\nabla f = \left( \frac{\partial f}{\partial x},\ \frac{\partial f}{\partial y},\ \frac{\partial f}{\partial z} \right)
$$

Integral doble en coordenadas polares:

```
\int_0^{2\pi}\int_0^{R} f(r,\theta)\, r\,dr\,d\theta
```

$$
\int_0^{2\pi}\int_0^{R} f(r,\theta)\, r\,dr\,d\theta
$$

Multiplicadores de Lagrange:

```
\nabla f = \lambda\, \nabla g
```

$$
\nabla f = \lambda\, \nabla g
$$

## Matrices y vectores

**Reglas:** las columnas se separan con `&`, las filas con `\\`. Se escribe entre `\begin{...}` y `\end{...}`.

| Tipo | Delimitadores | Se escribe |
| ---- | ------------- | ---------- |
| `bmatrix` | corchetes [ ] | la más usada |
| `pmatrix` | paréntesis ( ) | |
| `vmatrix` | barras (determinante) | |
| `matrix` | sin delimitador | |

```
\begin{bmatrix}
a & b \\
c & d
\end{bmatrix}
```

$$
\begin{bmatrix}
a & b \\
c & d
\end{bmatrix}
\qquad
\begin{pmatrix}
a & b \\
c & d
\end{pmatrix}
\qquad
\begin{vmatrix}
a & b \\
c & d
\end{vmatrix}
$$

**Matriz por vector** (como en mis apuntes de transformaciones, $x' = A\,x$):

```
\begin{bmatrix} x' \\ y' \end{bmatrix} =
\begin{bmatrix} a & b \\ c & d \end{bmatrix}
\begin{bmatrix} x \\ y \end{bmatrix}
```

$$
\begin{bmatrix} x' \\ y' \end{bmatrix} =
\begin{bmatrix} a & b \\ c & d \end{bmatrix}
\begin{bmatrix} x \\ y \end{bmatrix}
$$

**Tensor de esfuerzos 3D:**

```
\begin{bmatrix}
\sigma_x & \tau_{xy} & \tau_{xz} \\
\tau_{yx} & \sigma_y & \tau_{yz} \\
\tau_{zx} & \tau_{zy} & \sigma_z
\end{bmatrix}
```

$$
\begin{bmatrix}
\sigma_x & \tau_{xy} & \tau_{xz} \\
\tau_{yx} & \sigma_y & \tau_{yz} \\
\tau_{zx} & \tau_{zy} & \sigma_z
\end{bmatrix}
$$

**Esfuerzos principales** (matriz diagonal):

```
\begin{bmatrix}
\sigma_1 & 0 & 0 \\
0 & \sigma_2 & 0 \\
0 & 0 & \sigma_3
\end{bmatrix}
```

$$
\begin{bmatrix}
\sigma_1 & 0 & 0 \\
0 & \sigma_2 & 0 \\
0 & 0 & \sigma_3
\end{bmatrix}
$$

**Matrices de transformación de mis apuntes:**

Cizalla simple y cizalla pura:

```
\begin{bmatrix} 1 & \gamma \\ 0 & 1 \end{bmatrix}
\qquad
\begin{bmatrix} k & 0 \\ 0 & 1/k \end{bmatrix}
```

$$
\begin{bmatrix} 1 & \gamma \\ 0 & 1 \end{bmatrix}
\qquad
\begin{bmatrix} k & 0 \\ 0 & 1/k \end{bmatrix}
$$

Rotación de un ángulo $\theta$:

```
\begin{bmatrix}
\cos\theta & -\sin\theta \\
\sin\theta & \cos\theta
\end{bmatrix}
```

$$
\begin{bmatrix}
\cos\theta & -\sin\theta \\
\sin\theta & \cos\theta
\end{bmatrix}
$$

Coordenadas homogéneas (con traslación):

```
\begin{bmatrix} x' \\ y' \\ 1 \end{bmatrix} =
\begin{bmatrix} a & c & m \\ b & d & n \\ 0 & 0 & 1 \end{bmatrix}
\begin{bmatrix} x \\ y \\ 1 \end{bmatrix}
```

$$
\begin{bmatrix} x' \\ y' \\ 1 \end{bmatrix} =
\begin{bmatrix} a & c & m \\ b & d & n \\ 0 & 0 & 1 \end{bmatrix}
\begin{bmatrix} x \\ y \\ 1 \end{bmatrix}
$$

**Notación de vectores y matrices:**

| Quiero | Escribo | Se ve |
| ------ | ------- | ----- |
| Vector con flecha | `\vec{v}` | $\vec{v}$ |
| Vector en negrita | `\mathbf{v}` | $\mathbf{v}$ |
| Transpuesta | `A^T` | $A^T$ |
| Inversa | `A^{-1}` | $A^{-1}$ |
| Determinante | `\det(A)` | $\det(A)$ |
| Producto punto | `\vec{a}\cdot\vec{b}` | $\vec{a}\cdot\vec{b}$ |
| Producto cruz | `\vec{a}\times\vec{b}` | $\vec{a}\times\vec{b}$ |
| Norma | `\lVert \vec{v} \rVert` | $\lVert \vec{v} \rVert$ |

## Sistemas y ecuaciones alineadas

**Alinear varias ecuaciones por el signo `=`** (con `&` justo antes del `=`):

```
\begin{aligned}
x' &= ax + by \\
y' &= cx + dy
\end{aligned}
```

$$
\begin{aligned}
x' &= ax + by \\
y' &= cx + dy
\end{aligned}
$$

**Sistema con llave a la izquierda:**

```
\begin{cases}
x + y = 3 \\
x - y = 1
\end{cases}
```

$$
\begin{cases}
x + y = 3 \\
x - y = 1
\end{cases}
$$

**Función por tramos:**

```
f(x) =
\begin{cases}
x^2 & \text{si } x \geq 0 \\
-x & \text{si } x < 0
\end{cases}
```

$$
f(x) =
\begin{cases}
x^2 & \text{si } x \geq 0 \\
-x & \text{si } x < 0
\end{cases}
$$

## Unidades y texto

- Texto normal dentro de una fórmula: `\text{...}`.
- Unidades: un espacio antes y en letra normal: `8\ \text{MPa}` → $8\ \text{MPa}$.
- Unidades con potencia: `\gamma = 27\ \text{kN/m}^3` → $\gamma = 27\ \text{kN/m}^3$.
- Porcentaje: `\%` → $85\,\%$.
- Coma decimal: `3{,}46` → $3{,}46$. **Las llaves son necesarias**, porque sin ellas la coma lleva un espacio: $3,46$ (sin llaves).
- Un grado: `30^\circ` → $30^\circ$.

## Fórmulas de mis cursos

### Esfuerzos y Mohr

Esfuerzo vertical y relación de esfuerzos:

$$
\sigma_v = \gamma z \qquad K = \frac{\sigma_h}{\sigma_v}
$$

```
\sigma_v = \gamma z \qquad K = \frac{\sigma_h}{\sigma_v}
```

Esfuerzo horizontal (macizo isótropo, sin deformación lateral):

$$
\sigma_h = \frac{\nu}{1-\nu}\,\sigma_v
$$

```
\sigma_h = \frac{\nu}{1-\nu}\,\sigma_v
```

Esfuerzos sobre un plano (círculo de Mohr):

$$
\sigma_n = \tfrac{1}{2}(\sigma_1+\sigma_3) + \tfrac{1}{2}(\sigma_1-\sigma_3)\cos 2\theta
$$
$$
\tau = \tfrac{1}{2}(\sigma_1-\sigma_3)\sin 2\theta
$$

```
\sigma_n = \tfrac{1}{2}(\sigma_1+\sigma_3) + \tfrac{1}{2}(\sigma_1-\sigma_3)\cos 2\theta
\tau = \tfrac{1}{2}(\sigma_1-\sigma_3)\sin 2\theta
```

Centro y radio del círculo:

$$
C = \frac{\sigma_1+\sigma_3}{2} \qquad R = \frac{\sigma_1-\sigma_3}{2}
$$

```
C = \frac{\sigma_1+\sigma_3}{2} \qquad R = \frac{\sigma_1-\sigma_3}{2}
```

Criterio de Mohr-Coulomb y plano de falla:

$$
\tau = c + \sigma_n \tan\phi \qquad \beta = 45^\circ + \frac{\phi}{2}
$$

```
\tau = c + \sigma_n \tan\phi \qquad \beta = 45^\circ + \frac{\phi}{2}
```

Esfuerzo principal mayor en la falla:

$$
\sigma_1 = \sigma_3\,\frac{1+\sin\phi}{1-\sin\phi} + \frac{2c\cos\phi}{1-\sin\phi}
$$

```
\sigma_1 = \sigma_3\,\frac{1+\sin\phi}{1-\sin\phi} + \frac{2c\cos\phi}{1-\sin\phi}
```

### Deformación y elasticidad

$$
\varepsilon = \frac{\sigma}{E} \qquad \nu = -\frac{\varepsilon_{lat}}{\varepsilon_{ax}}
$$

```
\varepsilon = \frac{\sigma}{E} \qquad \nu = -\frac{\varepsilon_{lat}}{\varepsilon_{ax}}
```

Ley de Hooke generalizada (deformación en $x$):

$$
\varepsilon_x = \frac{1}{E}\left[\sigma_x - \nu(\sigma_y + \sigma_z)\right]
$$

```
\varepsilon_x = \frac{1}{E}\left[\sigma_x - \nu(\sigma_y + \sigma_z)\right]
```

### Clasificación geomecánica

Índice Q de Barton:

$$
Q = \frac{RQD}{J_n}\cdot\frac{J_r}{J_a}\cdot\frac{J_w}{SRF}
$$

```
Q = \frac{RQD}{J_n}\cdot\frac{J_r}{J_a}\cdot\frac{J_w}{SRF}
```

RMR:

$$
RMR = R_1 + R_2 + R_3 + R_4 + R_5 + \text{ajuste por orientación}
$$

```
RMR = R_1 + R_2 + R_3 + R_4 + R_5 + \text{ajuste por orientación}
```

Criterio de Hoek-Brown generalizado:

$$
\sigma_1 = \sigma_3 + \sigma_{ci}\left(m_b\,\frac{\sigma_3}{\sigma_{ci}} + s\right)^{a}
$$

```
\sigma_1 = \sigma_3 + \sigma_{ci}\left(m_b\,\frac{\sigma_3}{\sigma_{ci}} + s\right)^{a}
```

RQD y factor de seguridad:

$$
RQD = \frac{\sum L_{\geq 10\,\text{cm}}}{L_{total}} \times 100\,\% \qquad FS = \frac{\text{resistencia}}{\text{esfuerzo actuante}}
$$

```
RQD = \frac{\sum L_{\geq 10\,\text{cm}}}{L_{total}} \times 100\,\% \qquad FS = \frac{\text{resistencia}}{\text{esfuerzo actuante}}
```

### Cálculo en varias variables

Derivada direccional y plano tangente:

$$
D_{\vec{u}} f = \nabla f \cdot \vec{u} \qquad z - z_0 = f_x(x-x_0) + f_y(y-y_0)
$$

```
D_{\vec{u}} f = \nabla f \cdot \vec{u} \qquad z - z_0 = f_x(x-x_0) + f_y(y-y_0)
```

Jacobiano (cambio de variables):

$$
J = \begin{vmatrix}
\dfrac{\partial x}{\partial u} & \dfrac{\partial x}{\partial v} \\
\dfrac{\partial y}{\partial u} & \dfrac{\partial y}{\partial v}
\end{vmatrix}
$$

```
J = \begin{vmatrix}
\dfrac{\partial x}{\partial u} & \dfrac{\partial x}{\partial v} \\
\dfrac{\partial y}{\partial u} & \dfrac{\partial y}{\partial v}
\end{vmatrix}
```

Volumen con integral triple:

$$
V = \iiint_E dV = \int_a^b\int_{g_1(x)}^{g_2(x)}\int_{h_1(x,y)}^{h_2(x,y)} dz\,dy\,dx
$$

```
V = \iiint_E dV = \int_a^b\int_{g_1(x)}^{g_2(x)}\int_{h_1(x,y)}^{h_2(x,y)} dz\,dy\,dx
```

## Errores comunes

| Problema | Causa y solución |
| -------- | ---------------- |
| Solo sube un número de la potencia | Faltan llaves: `x^{10}`, no `x^10` |
| La fórmula sale como texto | Falta un `$`, o hay una línea en blanco dentro de `$$ ... $$` |
| Letras raras o mensaje de error en rojo | Un comando mal escrito o llave sin cerrar: cuenta las `{` y las `}` |
| Las filas de una matriz no se separan | Falta `\\` al final de cada fila (menos la última) |
| Las unidades salen en cursiva | Falta `\text{...}` |
| Dentro de un cuadro la fórmula se rompe | Cada línea del cuadro, incluidas las de `$$`, empieza con `>` |
| El valor absoluto rompe una tabla | La barra vertical separa columnas: escribe `\lvert x \rvert` |
| `\\` no hace nada | Solo funciona dentro de `matrix`, `aligned`, `cases`; para otra cosa usa dos fórmulas |

## Chuleta de comandos

```
\sigma \tau \theta \phi \mu \nu \varepsilon     griegas
_{ }  ^{ }                                      subíndice, potencia
\frac{ }{ }   \sqrt{ }   \sum   \int   \lim     operaciones
\partial   \nabla   \cdot   \times   \approx    cálculo y símbolos
\text{ }   \ (espacio)   \,   \quad             texto y espacios
\left( \right)                                  paréntesis que se ajustan
\begin{bmatrix} a & b \\ c & d \end{bmatrix}    matriz
\begin{aligned} a &= b \\ c &= d \end{aligned}  ecuaciones alineadas
\begin{cases} a & \text{si } x \\ b & \text{si no} \end{cases}
```
