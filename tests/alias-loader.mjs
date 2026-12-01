import { readFileSync, statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

function isFile(path) {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

function withExtension(path) {
  const candidates = [path, `${path}.ts`, `${path}.tsx`, `${path}.js`, `${path}.mjs`, `${path}/index.ts`, `${path}/index.tsx`];
  return candidates.find((candidate) => isFile(candidate)) ?? null;
}

export async function load(url, context, nextLoad) {
  if (url.endsWith("/next/image.js") || url.endsWith("/next/link.js")) {
    const name = url.endsWith("/next/image.js") ? "next/image" : "next/link";
    return {
      format: "module",
      source: `import { createRequire } from "node:module"; const require = createRequire(${JSON.stringify(url)}); const mod = require(${JSON.stringify(name)}); const loaded = mod.default ?? mod; export default loaded; export const getImageProps = mod.getImageProps; export const useLinkStatus = mod.useLinkStatus;`,
      shortCircuit: true,
    };
  }
  if (url.endsWith(".json")) {
    return nextLoad(url, {
      ...context,
      importAttributes: { ...context.importAttributes, type: "json" },
    });
  }
  if (url.endsWith(".tsx")) {
    const { default: ts } = await import("typescript");
    const source = readFileSync(fileURLToPath(url), "utf8");
    const result = ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
      },
      fileName: fileURLToPath(url),
    });
    return { format: "module", source: result.outputText, shortCircuit: true };
  }
  return nextLoad(url, context);
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("next/") && !specifier.includes(".")) {
    const candidate = fileURLToPath(new URL(`../node_modules/${specifier}.js`, import.meta.url));
    if (isFile(candidate)) return nextResolve(`${specifier}.js`, context);
  }
  let absolute = null;
  if (specifier.startsWith("@/")) {
    absolute = fileURLToPath(new URL(`../src/${specifier.slice(2)}`, import.meta.url));
  } else if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL) {
    absolute = fileURLToPath(new URL(specifier, context.parentURL));
  }
  if (absolute) {
    const file = withExtension(absolute);
    if (file) return nextResolve(pathToFileURL(file).href, context);
  }
  try {
    return await nextResolve(specifier, context);
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? error.code : "";
    if (code === "ERR_MODULE_NOT_FOUND" && !specifier.endsWith(".js") && !specifier.startsWith(".") && !specifier.startsWith("@/")) {
      return nextResolve(`${specifier}.js`, context);
    }
    throw error;
  }
}
