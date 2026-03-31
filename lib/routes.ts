import { fs } from "@titanpl/native";

const APP_FILE = "../app/app.ts";

export type RouteType = "action" | "reply";

export interface WriteRouteOptions {
  owner?: string;
  method: string;
  path: string;
  type: RouteType;
  action?: string;
  value?: unknown;
}

function shouldSkip(): boolean {
  try {
    if (!fs.exists(APP_FILE)) return true;
    return false;
  } catch {
    return true;
  }
}

export function normalizePath(path: string): string {
  return path.trim();
}

export function joinPath(base: string, path: string): string {
  const b = base.replace(/^\/|\/$/g, "");
  const p = path.replace(/^\/|\/$/g, "");

  if (!b) return `/${p}`;
  if (!p) return `/${b}`;

  return `/${b}/${p}`;
}

function ensureImport(code: string): string {
  if (!/from\s+["']@titanpl\/route["']/.test(code)) {
    return `import t from "@titanpl/route";\n\n${code}`;
  }
  return code;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function routeLinePattern(method: string, path: string): RegExp {
  const normalizedPath = normalizePath(path);
  const normalizedMethod = method.toLowerCase();

  return new RegExp(
    `^t\\.${normalizedMethod}\\("${escapeRegExp(normalizedPath)}"\\)\\.(?:action|reply)\\([^\\n]*\\);\\r?\\n?`,
    "m",
  );
}

function routeOwnerComment(owner: string): string {
  return ` // @t8n-route-owner:${owner}`;
}

function routeOwnerPattern(owner: string): RegExp {
  return new RegExp(
    `^t\\.(?:get|post|put|delete)\\("[^"\\n]*"\\)\\.(?:action|reply)\\([^\\n]*\\);${escapeRegExp(routeOwnerComment(owner))}\\r?\\n?`,
    "m",
  );
}

function anyMethodRouteLinePattern(path: string): RegExp {
  const normalizedPath = normalizePath(path);

  return new RegExp(
    `^t\\.(?:get|post|put|delete)\\("${escapeRegExp(normalizedPath)}"\\)\\.(?:action|reply)\\([^\\n]*\\);(?:\\s*//(?!\\s*@t8n-route-owner:)[^\\n]*)?\\r?$`,
    "gm",
  );
}

function appendRoute(code: string, line: string): string {
  const startIndex = code.indexOf("t.start(");

  if (startIndex !== -1) {
    const before = code.slice(0, startIndex).trimEnd();
    const after = code.slice(startIndex);

    return `${before}\n\n${line}\n\n${after}`;
  }

  return code.trimEnd() + `\n\n${line}\n`;
}

function writeIfChanged(nextCode: string, previousCode: string): void {
  const normalizedNext = nextCode.replace(/\r\n/g, "\n").trim();
  const normalizedPrevious = previousCode.replace(/\r\n/g, "\n").trim();

  if (normalizedNext === normalizedPrevious) {
    return;
  }

  // Ensure consistent file ending
  const finalCode = normalizedNext + "\n";
  fs.writeFile(APP_FILE, finalCode);
}

function buildRouteLine({
  owner,
  method,
  path,
  type,
  action,
  value,
}: WriteRouteOptions): string {
  const suffix = owner ? routeOwnerComment(owner) : "";

  if (type === "action") {
    return `t.${method.toLowerCase()}("${path}").action("${action}");${suffix}`;
  }

  return `t.${method.toLowerCase()}("${path}").reply(${JSON.stringify(value)});${suffix}`;
}

export function writeRoute({
  owner,
  method,
  path,
  type,
  action,
  value,
}: WriteRouteOptions): void {
  if (shouldSkip()) return;

  const normalizedPath = normalizePath(path);

  let code = String(fs.readFile(APP_FILE));
  code = ensureImport(code);

  const line = buildRouteLine({
    owner,
    method,
    path: normalizedPath,
    type,
    action,
    value,
  });

  if (owner) {
    const existingOwnerPattern = routeOwnerPattern(owner);
    if (existingOwnerPattern.test(code)) {
      const updatedCode = code.replace(existingOwnerPattern, `${line}\n`);
      writeIfChanged(updatedCode.trimEnd() + "\n", code);
      return;
    }

    const legacyRouteMatches = code.match(anyMethodRouteLinePattern(normalizedPath)) || [];
    if (legacyRouteMatches.length === 1) {
      const legacyLine = legacyRouteMatches[0];
      const updatedCode = code.replace(legacyLine, line);
      writeIfChanged(updatedCode.trimEnd() + "\n", code);
      return;
    }
  }

  const existingRoutePattern = routeLinePattern(method, normalizedPath);
  if (existingRoutePattern.test(code)) {
    const updatedCode = code.replace(
      existingRoutePattern,
      `${line}\n`,
    );
    writeIfChanged(updatedCode.trimEnd() + "\n", code);
    return;
  }

  const updated = appendRoute(code, line);
  writeIfChanged(updated, code);
}

export function removeRoute({
  owner,
  method,
  path,
  type,
  action,
  value,
}: WriteRouteOptions): void {
  if (shouldSkip()) return;

  const normalizedPath = normalizePath(path);

  let code = String(fs.readFile(APP_FILE));
  const linePattern = owner
    ? routeOwnerPattern(owner)
    : action !== undefined || value !== undefined
      ? new RegExp(
          `^${escapeRegExp(
            buildRouteLine({
              method,
              path: normalizedPath,
              type,
              action,
              value,
            }),
          )}\\r?\\n?`,
          "m",
        )
      : routeLinePattern(method, normalizedPath);

  if (!linePattern.test(code)) return;

  const updatedCode = code.replace(linePattern, "").trimEnd() + "\n";
  writeIfChanged(updatedCode, code);
}
