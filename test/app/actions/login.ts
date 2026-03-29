import { defineAction } from "@titanpl/native";
import UserController from "app/controllers/user";

// interface UserResponse { uid: string; username: string; }
// <UserResponse>

export default defineAction((req) => {
    const uc = new UserController();
    return uc.login(req);
});
