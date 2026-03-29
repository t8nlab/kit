import { RouteMethodDecorator } from "./core";

export type { MethodDecoratorFactory, RouteDefinition, RouteMethodDecorator } from "./core";
export { http } from "./core";
export declare function Controller(target: Function): void;
export declare function Controller(basePath: string): ClassDecorator;
export declare function Get(path: string, type: "action", actionName: string): RouteMethodDecorator;
export declare function Get(path: string, type: "reply", replyValue?: unknown): RouteMethodDecorator;
export declare function Get(path: string, type: "reply", actionName: undefined, replyValue?: unknown): RouteMethodDecorator;
export declare function Post(path: string, type: "action", actionName: string): RouteMethodDecorator;
export declare function Post(path: string, type: "reply", replyValue?: unknown): RouteMethodDecorator;
export declare function Post(path: string, type: "reply", actionName: undefined, replyValue?: unknown): RouteMethodDecorator;
export declare function Put(path: string, type: "action", actionName: string): RouteMethodDecorator;
export declare function Put(path: string, type: "reply", replyValue?: unknown): RouteMethodDecorator;
export declare function Put(path: string, type: "reply", actionName: undefined, replyValue?: unknown): RouteMethodDecorator;
export declare function Delete(path: string, type: "action", actionName: string): RouteMethodDecorator;
export declare function Delete(path: string, type: "reply", replyValue?: unknown): RouteMethodDecorator;
export declare function Delete(path: string, type: "reply", actionName: undefined, replyValue?: unknown): RouteMethodDecorator;
