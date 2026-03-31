import t from "@titanpl/route";

t.get("/").reply("Ready to land on Titan Planet 🚀");

t.get("/huii").reply("public route");

t.get("/user/login").action("login"); // @t8n-route-owner:UserController:login

t.start(5100, "Titan Running!");
