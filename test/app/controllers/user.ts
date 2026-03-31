import { Controller, Get, Post } from "@t8n/kit";
import { jwt } from "@titanpl/native";

type User = {
    uid: string;
    username: string;
    password: string;
};



const users: User[] = [
    {
        uid: "12345",
        username: "soham",
        password: "hui",
    },
    {
        uid: "123456",
        username: "riki",
        password: "hui",
    },
];





@Controller("/user")
class UserController {
    @Post("/login", "action", "login")
    login(req: any) {
        const reqUsername = req.body.username;
        const reqPass = req.body.password;

        const user = users.find(
            (u) => u.username === reqUsername && u.password === reqPass,
        );

        if (!user) {
            return {
                message: "Invalid username or password",
            };
        }

        const token = jwt.sign(
            {
                username: user.username,
                password: user.password,
            },
            "secret",
            { expiresIn: "24h" },
        );

        return {
            user,
            token,
            message: "User Logined successfully",
        };
    }
    
}

export default UserController;
