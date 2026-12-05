import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const KIT = join(dirname(fileURLToPath(import.meta.url)), "..", "kit");
const strip = (file) => readFileSync(join(KIT, file), "utf8").replace(/^export /gm, "");

export function kitScript() {
  return strip("iso-kit.mjs");
}

export function glScript() {
  return strip("gl.mjs");
}

// Un módulo del kit envuelto en su propio espacio de nombres: `const G = (() => { ...; return { ... }; })();`.
// Sus nombres internos no chocan con los de la página, y sus imports del kit resuelven a las funciones de
// `kitScript()`, que debe ir antes.
function namespaced(file, name) {
  const source = readFileSync(join(KIT, file), "utf8").replace(/^import .*$/gm, "");
  const names = [...source.matchAll(/^export (?:const|function|let) (\w+)/gm)].map((m) => m[1]);
  return `const ${name} = (() => {\n${source.replace(/^export /gm, "")}\nreturn { ${names.join(", ")} };\n})();\n`;
}

// La biblioteca de equipos (kit/equipos.mjs) para el navegador, con lathe.mjs, del que depende.
// Deja definidos `G` (lathe) y `EQ` (equipos). Va después de `kitScript()`.
export function equiposScript() {
  return namespaced("lathe.mjs", "G") + namespaced("equipos.mjs", "EQ");
}

// El dibujante de mallas (kit/malla.mjs) para el navegador, como `MALLA`. Va después de `equiposScript()`,
// que define `G`.
export function mallaScript() {
  return namespaced("malla.mjs", "MALLA");
}
