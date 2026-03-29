import { defineAction } from "@titanpl/native";
import "app/controllers/user";

export const getuser = defineAction(() => {
  return "ok";
});
