import { http, type RouteMethodDecorator } from "./core";

const decoratePut = http.createMethodDecorator("PUT") as (
  path: string,
  type: "action" | "reply",
  actionNameOrReplyValue?: unknown,
  replyValue?: unknown,
) => RouteMethodDecorator;

export function Put(
  path: string,
  type: "action",
  actionName: string,
): RouteMethodDecorator;
export function Put(
  path: string,
  type: "reply",
  replyValue?: unknown,
): RouteMethodDecorator;
export function Put(
  path: string,
  type: "reply",
  actionName: undefined,
  replyValue?: unknown,
): RouteMethodDecorator;
export function Put(
  path: string,
  type: "action" | "reply",
  actionNameOrReplyValue?: unknown,
  replyValue?: unknown,
): RouteMethodDecorator {
  return decoratePut(
    path,
    type,
    actionNameOrReplyValue,
    replyValue,
  );
}
