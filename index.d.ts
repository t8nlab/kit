import type {
  MethodDecoratorFactory,
  RouteDefinition,
} from "./http/index";
import { http } from "./http/index";
import type { RouteType, WriteRouteOptions } from "./lib/index";
import {
  joinPath,
  normalizePath,
  removeRoute,
  writeRoute,
} from "./lib/index";

/**
 * `@t8n/kit` provides decorator helpers for building TitanPl route files from
 * controller-style TypeScript classes.

* Preferred usage:
 *
 * ```ts
 * import { Controller, Get, Post } from "@t8n/kit";
 *
 * @Controller("/auth")
 * class AuthController {
 *   @Post("/login", "action")
 *   login() {}
 *
 *   @Post("/register", "action")
 *   register() {}
 * }
 * ```
 *
 * Route-only usage is also supported when you do not want a shared prefix:
 *
 * ```ts
 * import { Get } from "@t8n/kit";
 *
 * class PublicRoutes {
 *   @Get("/health", "reply", "ok")
 *   health() {}
 * }
 * ```
 *
 * Recommended structure:
 *
 * ```ts
 * import { Controller, Get, Post } from "@t8n/kit";
 *
 * @Controller("/users")
 * class UsersRoutes {
 *   @Get("/", "action", "getUsers")
 *   list() {}
 *
 *   @Get("/:id", "action", "getUser")
 *   get() {}
 *
 *   @Post("/", "action", "createUser")
 *   create() {}
 * }
 * ```
 *
 * Notes:
 * - Prefer `@Controller("/prefix")` when several routes share the same base path.
 * - Prefer plain `@Get(...)`, `@Post(...)`, `@Put(...)`, or `@Delete(...)` on a
 *   class without `@Controller(...)` for standalone routes.
 * - Use `"action"` with a required action name.
 * - Use `"reply"` with the reply value as the third argument.
 */

export type { MethodDecoratorFactory, RouteDefinition, RouteType, WriteRouteOptions };

/**
 * Internal runtime state used by the decorator system.
 *
 * Most apps should use `@Controller`, `@Get`, `@Post`, `@Put`, and `@Delete`
 * instead of working with this object directly.
 */
export { http };

/**
 * Class decorator for grouping route methods under a shared base path.
 *
 * Preferred form: use `@Controller("/users")` to prefix all decorated methods
 * in the class with `/users`.
 *
 * You can also use `@Controller` without a path when you only want the class to
 * act as a route container.
 *
 * @param target Class target when used as `@Controller`.
 */
export declare function Controller(target: Function): void;

/**
 * Class decorator factory for grouping route methods under a shared base path.
 *
 * Example: `@Controller("/auth")` prefixes `@Post("/login", "action")` as
 * `/auth/login`.
 *
 * @param basePath Base URL prefix added before each decorated method path.
 */
export declare function Controller(basePath: string): ClassDecorator;

/**
 * Create a `GET` route.
 *
 * Example: `@Get("/:id", "action", "getUser")` or `@Get("/health", "reply", "ok")`.
 */
export declare const Get: MethodDecoratorFactory;

/**
 * Create a `POST` route.
 *
 * Example: `@Post("/login", "action", "login")` or `@Post("/", "action", "createUser")`.
 */
export declare const Post: MethodDecoratorFactory;

/**
 * Create a `PUT` route.
 *
 * Example: `@Put("/:id", "action", "updateUser")`.
 */
export declare const Put: MethodDecoratorFactory;

/**
 * Create a `DELETE` route.
 *
 * Example: `@Delete("/:id", "action", "deleteUser")`.
 */
export declare const Delete: MethodDecoratorFactory;

/**
 * Normalize a route path string.
 *
 * This keeps surrounding whitespace out of controller and method paths before
 * they are written into the generated Titan route file.
 */
export { normalizePath };

/**
 * Join a controller base path and a route path into one normalized route.
 *
 * Example:
 *
 * ```ts
 * joinPath("/users", "/:id"); // "/users/:id"
 * joinPath("", "/health"); // "/health"
 * ```
 */
export { joinPath };

/**
 * Write a route line into the generated Titan application route file.
 *
 * Most users should prefer decorators over calling this directly.
 */
export { writeRoute };

/**
 * Remove a previously written route line from the generated Titan application
 * route file.
 *
 * This is primarily useful for internal route rewriting and advanced tooling.
 */
export { removeRoute };
