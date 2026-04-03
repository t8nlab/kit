import { http, type RouteMethodDecorator } from "./core";

const decorateGet = http.createMethodDecorator("GET") as (
  path: string,
  type: "action" | "reply",
  actionNameOrReplyValue?: unknown,
  replyValue?: unknown,
) => RouteMethodDecorator;

export function Get(
  path: string,
  type: "action",
  actionName: string,
): RouteMethodDecorator;
export function Get(
  path: string,
  type: "reply",
  replyValue?: unknown,
): RouteMethodDecorator;
export function Get(
  path: string,
  type: "reply",
  actionName: undefined,
  replyValue?: unknown,
): RouteMethodDecorator;
export function Get(
  path: string,
  type: "action" | "reply",
  actionNameOrReplyValue?: unknown,
  replyValue?: unknown,
): RouteMethodDecorator {
  return decorateGet(
    path,
    type,
    actionNameOrReplyValue,
    replyValue,
  );
}

