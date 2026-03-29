export type RouteType = "action" | "reply";

export interface WriteRouteOptions {
  owner?: string;
  method: string;
  path: string;
  type: RouteType;
  action?: string;
  value?: unknown;
}

export declare function normalizePath(path: string): string;
export declare function joinPath(base: string, path: string): string;
export declare function removeRoute(route: WriteRouteOptions): void;
export declare function writeRoute(route: WriteRouteOptions): void;
