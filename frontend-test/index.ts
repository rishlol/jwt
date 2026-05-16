import express from "express";
import path from "path";

const app = express();
const dir = import.meta.dir;

app.use(express.static(dir));

app.get("/", (req, res) => res.sendFile(path.join(dir, "index.html")));
app.get("/register", (req, res) => res.sendFile(path.join(dir, "register.html")));
app.get("/login", (req, res) => res.sendFile(path.join(dir, "login.html")));
app.get("/dashboard", (req, res) => res.sendFile(path.join(dir, "dashboard.html")));

app.listen(5173, () => console.log("Frontend running at http://localhost:5173"));
