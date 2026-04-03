import { joinPath, type RouteType, writeRoute } from "../lib/index";

export interface RouteDefinition {
  target: object;
  owner: string;
  method: string;
  path: string;
  type: RouteType;
  action: string;
  value?: unknown;
}

export type RouteMethodDecorator = (
  target: object,
  propertyKey: string | symbol,
  descriptor: PropertyDescriptor,
) => void;

export interface MethodDecoratorFactory {
  (path: string, type: "action", actionName: string): RouteMethodDecorator;
  (path: string, type: "reply", replyValue?: unknown): RouteMethodDecorator;
  (path: string, type: "reply", actionName: undefined, replyValue?: unknown): RouteMethodDecorator;
}

export type RouteDecoratorArgs =
  | [path: string, type: "action", actionName: string]
  | [path: string, type: "reply", replyValue?: unknown]
  | [path: string, type: "reply", actionName: undefined, replyValue?: unknown];

const controllerMap = new WeakMap<object, string>();
const routeMeta: RouteDefinition[] = [];
export const controllerPathKey = Symbol.for("@t8n/kit/controller-path");
export const routeMetaKey = Symbol.for("@t8n/kit/route-meta");



let built = false;

/**
 * Hooks into the Titan runtime's start function to ensure route building
 * happens once at the last possible moment of script evaluation.
 */
function hookStart(): void {
  const g = globalThis as any;
  const runtime = g.t || (g.Titan && g.Titan.Runtime);
  if (!runtime) return;

  if (runtime.start && !runtime.start.__t8n_kit_hooked) {
    const original = runtime.start;
    const wrapper = function (this: any, ...args: any[]) {
      buildRoutes();
      return original.apply(this, args);
    };
    wrapper.__t8n_kit_hooked = true;
    runtime.start = wrapper;
  }
}

// Initial hook attempt
hookStart();

function getControllerPath(target: object): string {
  const ownPath = (target as { [controllerPathKey]?: string })[controllerPathKey];
  if (typeof ownPath === "string") {
    return ownPath;
  }

  if (controllerMap.has(target)) {
    return controllerMap.get(target) || "";
  }

  const prototypeTarget =
    "prototype" in target &&
    typeof (target as { prototype?: object }).prototype === "object"
      ? (target as { prototype: object }).prototype
      : undefined;

  if (prototypeTarget) {
    const prototypePath = (prototypeTarget as { [controllerPathKey]?: string })[
      controllerPathKey
    ];
    if (typeof prototypePath === "string") {
      return prototypePath;
    }
  }

  if (prototypeTarget && controllerMap.has(prototypeTarget)) {
    return controllerMap.get(prototypeTarget) || "";
  }

  const constructorTarget = (target as { constructor?: object }).constructor;
  if (
    constructorTarget &&
    (typeof constructorTarget === "object" ||
      typeof constructorTarget === "function")
  ) {
    const constructorPath = (
      constructorTarget as { [controllerPathKey]?: string }
    )[controllerPathKey];
    if (typeof constructorPath === "string") {
      return constructorPath;
    }
  }

  const parentTarget = Object.getPrototypeOf(target);
  if (parentTarget && controllerMap.has(parentTarget)) {
    return controllerMap.get(parentTarget) || "";
  }

  return "";
}

function enqueueBuild(task: () => void): void {
  task();
}

function scheduleBuild(): void {
  hookStart();
  // We no longer call buildRoutes() immediately here because it causes
  // loops with the watcher as each decorator triggers a change.
  // Instead, it's called by the t.start hook or manually.
}

function resolveDecoratorArgs(
  type: RouteType,
  actionNameOrReplyValue?: unknown,
  replyValue?: unknown,
): { actionName?: string; replyValue?: unknown } {
  if (type === "action") {
    if (
      typeof actionNameOrReplyValue !== "string" ||
      actionNameOrReplyValue.trim() === ""
    ) {
      throw new TypeError(
        'Action routes require an action name. Use @Get("/path", "action", "actionName").',
      );
    }

    return { actionName: actionNameOrReplyValue };
  }

  if (replyValue !== undefined) {
    return { replyValue };
  }

  return { replyValue: actionNameOrReplyValue };
}

function createMethodDecorator(method: string): MethodDecoratorFactory {
  return (
    path: string,
    type: RouteType,
    actionNameOrReplyValue?: unknown,
    replyValue?: unknown,
  ) => {
    const resolved = resolveDecoratorArgs(
      type,
      actionNameOrReplyValue,
      replyValue,
    );

    return (target, key) => {
      const owner = `${(target as { constructor?: { name?: string } }).constructor?.name || "AnonymousController"}:${String(key)}`;
      const route = {
        target,
        owner,
        method,
        path,
        type,
        action: resolved.actionName || String(key),
        value: resolved.replyValue,
      };

      routeMeta.push(route);
      const handler = (target as Record<string, unknown>)[String(key)];
      if (typeof handler === "function") {
        (
          handler as ((...args: unknown[]) => unknown) & {
            [routeMetaKey]?: Omit<RouteDefinition, "target">;
          }
        )[routeMetaKey] = {
          owner,
          method,
          path,
          type,
          action: resolved.actionName || String(key),
          value: resolved.replyValue,
        };
      }

      scheduleBuild();
    };
  };
}

function buildRoutes(): void {
  if (built) return;
  built = true;

  for (const route of routeMeta) {
    const basePath = getControllerPath(route.target);
    const fullPath = joinPath(basePath, route.path);

    writeRoute({
      owner: route.owner,
      method: route.method,
      path: fullPath,
      type: route.type,
      action: route.action,
      value: route.value,
    });
  }
}

export const http = {
  buildRoutes,
  scheduleBuild,
  controllerMap,
  routeMeta,
  createMethodDecorator,
};
