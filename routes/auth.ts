import express from "express";
import { Statement } from "bun:sqlite";
import db from "../db";

const auth = express.Router();

/* curl localhost:3000/auth -d '{"user": "test", "pass": "testpass"}' -H "Content-Type: application/json" */
auth.post("/", (req, res) => {
    console.log(req.body);
    res.end();
})

auth.get("/test", (req, res) => {
    const stmt: Statement = db.database.query("SELECT * FROM users;");
    const db_res = stmt.all();
    console.log(db_res);
    res.json({ "status": 200, "res": db_res.map((val, i) => JSON.stringify(val)).join(" ") });
})

/* curl localhost:3000/auth -d '{"user": "test", "pwdhash": "testpass"}' -H "Content-Type: application/json" */
auth.post("/test", (req, res) => {
    const stmt: Statement = db.database.prepare("INSERT INTO users (user, pwdhash) VALUES (?, ?);");
    stmt.all(req.body.user, req.body.pwdhash);
    res.json({ "status": 200 });
})

export default auth;
