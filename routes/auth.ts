import express from "express";
import { Statement } from "bun:sqlite";
import bcrypt from "bcrypt";
import * as jose from "jose"
import db from "../db";
import ENV from "../ENV";

const auth = express.Router();
const SECRET = ENV.SECRET;
const salt_factor = 12;

/* curl localhost:3000/auth -d '{"user": "test", "pwd": "testpass"}' -H "Content-Type: application/json" */
auth.post("/", (req, res) => {
    console.log(req.body);
    res.end();
});

auth.get("/getall", (req, res) => {
    const stmt: Statement = db.database.query("SELECT * FROM users;");
    const db_res = stmt.all();
    res.json({ "status": 200, "res": db_res });
});

/* curl localhost:3000/auth/test -d '{"user": "test", "pwd": "testpass"}' -H "Content-Type: application/json" */
auth.post("/register", (req, res) => {
    const user: string = req.body.user ?? "null";
    const pwd: string = req.body.pwd ?? "null";

    // Ensure valid user/pwd
    if(user == "null") {
        res.json({ "status": 401, "message": "Enter valid user!" });
    } else if(pwd == "null") {
        res.json({ "status": 401, "message": "Enter valid pwd!" });
    }

    // Generate salt for user
    const salt: string = bcrypt.genSaltSync(salt_factor);
    const pwd_hash: string = bcrypt.hashSync(pwd, salt);

    // Insert user into database
    const stmt: Statement = db.database.prepare("INSERT INTO users (user, pwdhash, salt) VALUES (?, ?, ?);");
    const db_res = stmt.run(user, pwd_hash, salt);
    res.json({ "status": 201, "res": db_res });
});

auth.post("/login", (req, res) => {
    const user: string = req.body.user ?? "null";
    const pwd: string = req.body.pwd ?? "null";

    // Ensure valid user/pwd
    if(user == "null") {
        res.json({ "status": 401, "message": "Enter valid user!" });
    } else if(pwd == "null") {
        res.json({ "status": 401, "message": "Enter valid pwd!" });
    }
    
    // Get password + salt for user from database
    const stmt: Statement = db.database.query("SELECT pwdhash, salt FROM users WHERE user=?;");
    const db_res = stmt.get(user) as { pwdhash: string, salt: string };

    // Generate password hash from received pwd + user's salt
    const pwd_hash: string = bcrypt.hashSync(pwd, db_res.salt);

    // Verify password hash is correct
    if(pwd_hash != (db_res.pwdhash)!) {
        res.json({ "status": 401 });
    }

    // Create jwt token
    let claims: jose.JWTPayload = {
        "iss": req.ip,
    }
    const jwt = new jose.SignJWT(claims)
        .setProtectedHeader({ "alg": "HS256" })
        .setExpirationTime("2h")
        .sign(Uint8Array.from(Buffer.from(SECRET!, "base64")))
    res.json({ "status": 200, "token": jwt });
});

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
