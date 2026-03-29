import { http, type RouteMethodDecorator } from "./core";

const decoratePost = http.createMethodDecorator("POST") as (
  path: string,
  type: "action" | "reply",
  actionNameOrReplyValue?: unknown,
  replyValue?: unknown,
) => RouteMethodDecorator;

export function Post(
  path: string,
  type: "action",
  actionName: string,
): RouteMethodDecorator;
export function Post(
  path: string,
  type: "reply",
  replyValue?: unknown,
): RouteMethodDecorator;
export function Post(
  path: string,
  type: "reply",
  actionName: undefined,
  replyValue?: unknown,
): RouteMethodDecorator;
export function Post(
  path: string,
  type: "action" | "reply",
  actionNameOrReplyValue?: unknown,
  replyValue?: unknown,
): RouteMethodDecorator {
  return decoratePost(
    path,
    type,
    actionNameOrReplyValue,
    replyValue,
  );
}
