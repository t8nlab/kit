import { http, type RouteMethodDecorator } from "./core";

const decorateDelete = http.createMethodDecorator("DELETE") as (
  path: string,
  type: "action" | "reply",
  actionNameOrReplyValue?: unknown,
  replyValue?: unknown,
) => RouteMethodDecorator;

export function Delete(
  path: string,
  type: "action",
  actionName: string,
): RouteMethodDecorator;
export function Delete(
  path: string,
  type: "reply",
  replyValue?: unknown,
): RouteMethodDecorator;
export function Delete(
  path: string,
  type: "reply",
  actionName: undefined,
  replyValue?: unknown,
): RouteMethodDecorator;
export function Delete(
  path: string,
  type: "action" | "reply",
  actionNameOrReplyValue?: unknown,
  replyValue?: unknown,
): RouteMethodDecorator {
  return decorateDelete(
    path,
    type,
    actionNameOrReplyValue,
    replyValue,
  );
}
