import { joinPath, normalizePath, writeRoute, type RouteType } from "../lib/index";
import { controllerPathKey, http, routeMetaKey } from "./core";

type MethodRouteMeta = {
  owner: string;
  method: string;
  path: string;
  type: RouteType;
  action: string;
  value?: unknown;
};

function applyController(
  target: Function,
  basePath: string,
): void {
    const normalizedPath = normalizePath(basePath);
    (target as { [controllerPathKey]?: string })[controllerPathKey] =
      normalizedPath;
    (target.prototype as { [controllerPathKey]?: string })[controllerPathKey] =
      normalizedPath;
    http.controllerMap.set(target, normalizedPath);
    http.controllerMap.set(target.prototype, normalizedPath);

    const methodNames = Object.getOwnPropertyNames(target.prototype).filter(
      (name) => name !== "constructor",
    );

    for (const methodName of methodNames) {
      const handler = target.prototype[
        methodName as keyof typeof target.prototype
      ] as
        | (((...args: unknown[]) => unknown) & {
            [routeMetaKey]?: MethodRouteMeta;
          })
        | undefined;

      const route = handler?.[routeMetaKey];
      if (!route) continue;

      writeRoute({
        owner: route.owner,
        method: route.method,
        path: joinPath(normalizedPath, route.path),
        type: route.type,
        action: route.action,
        value: route.value,
      });
    }

    http.scheduleBuild();
}

export function Controller(target: Function): void;
export function Controller(basePath: string): ClassDecorator;
export function Controller(targetOrBasePath: Function | string): void | ClassDecorator {
  if (typeof targetOrBasePath === "function") {
    applyController(targetOrBasePath, "");
    return;
  }

  return function (target) {
    applyController(target, targetOrBasePath);
  };
}
