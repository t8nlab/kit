import type { RouteType } from "../lib/index";

export interface RouteDefinition {
  target: object;
  owner: string;
  method: string;
  path: string;
  type: RouteType;
  action: string;
  value?: unknown;
}

export type MethodDecoratorFactory = (
  path: string,
  type: RouteType,
  actionName?: string,
  replyValue?: unknown,
) => MethodDecorator;

export declare const http: {
  buildRoutes: () => void;
  scheduleBuild: () => void;
  controllerMap: WeakMap<object, string>;
  routeMeta: RouteDefinition[];
  createMethodDecorator: (method: string) => MethodDecoratorFactory;
  readonly built: boolean;
  readonly scheduled: boolean;
};
