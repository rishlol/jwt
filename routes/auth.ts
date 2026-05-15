import express from "express";
import { Statement } from "bun:sqlite";
import * as jose from "jose"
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
    res.json({ "status": 200, "res": db_res });
})

/* curl localhost:3000/auth/test -d '{"user": "test", "pwdhash": "testpass"}' -H "Content-Type: application/json" */
auth.post("/test", (req, res) => {
    const stmt: Statement = db.database.prepare("INSERT INTO users (user, pwdhash) VALUES (?, ?);");
    const db_res = stmt.run(req.body.user, req.body.pwdhash);
    res.json({ "status": 200, "res": db_res });
})

// Symmetric encryption
// const secret = crypto.randomBytes(32)
// const alg: string = "HS256"
// let claims: jose.JWTPayload = {
//     "iss": "http://localhost:3000",
// }
// const jwt = await new jose.SignJWT(claims)
//     .setProtectedHeader({ "alg": alg })
//     .setExpirationTime("2h")
//     .sign(secret)
// console.log(jwt)

// const verf = await jose.jwtVerify(jwt, secret)
// console.log(verf)

export default auth;
