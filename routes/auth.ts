import express from "express";
import { Statement } from "bun:sqlite";
import bcrypt from "bcrypt";
import * as jose from "jose"
import db from "../db";
import ENV from "../ENV";

const auth = express.Router();
const SECRET = Uint8Array.from(Buffer.from(ENV.SECRET!, "base64"));
const salt_factor = 12;

/* curl localhost:3000/auth -d '{"user": "test", "pwd": "testpass"}' -H "Content-Type: application/json" */
auth.post("/", (req, res) => {
    console.log(req.body);
    res.json({ "message": "Auth working..." });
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
        return res.json({ "status": 401, "message": "Enter valid user!" });
    } else if(pwd == "null") {
        return res.json({ "status": 401, "message": "Enter valid pwd!" });
    }

    // Check if user already exists
    const unique_user: Statement = db.database.query("SELECT user from users where user = ?;");
    if((unique_user.get(user) as { "user": string }))
        return res.json({ "status": 402, "message": "Username taken!" })

    // Generate salt for user
    const salt: string = bcrypt.genSaltSync(salt_factor);
    const pwd_hash: string = bcrypt.hashSync(pwd, salt);

    // Insert user into database
    const stmt: Statement = db.database.prepare("INSERT INTO users (user, pwdhash, salt) VALUES (?, ?, ?);");
    const db_res = stmt.run(user, pwd_hash, salt);
    res.json({ "status": 201, "res": db_res });
});

auth.post("/login", async (req, res) => {
    const user: string = req.body.user ?? "null";
    const pwd: string = req.body.pwd ?? "null";

    // Ensure valid user/pwd
    if(user == "null") {
        return res.json({ "status": 401, "message": "Enter valid user!" });
    } else if(pwd == "null") {
        return res.json({ "status": 401, "message": "Enter valid pwd!" });
    }
    
    // Get password + salt for user from database
    const stmt: Statement = db.database.query("SELECT pwdhash, salt FROM users WHERE user=?;");
    const db_res = stmt.get(user) as { pwdhash: string, salt: string };

    // Generate password hash from received pwd + user's salt
    const pwd_hash: string = bcrypt.hashSync(pwd, db_res.salt);

    // Verify password hash is correct
    if(pwd_hash != (db_res.pwdhash)!) {
        return res.json({ "status": 401 });
    }

    // Create jwt token
    let claims: jose.JWTPayload = {
        "iss": req.ip,
    }
    const jwt = await new jose.SignJWT(claims)
        .setProtectedHeader({ "alg": "HS256" })
        .setExpirationTime("2h")
        .sign(SECRET)
    res.json({ "status": 200, "token": jwt });
});

export default auth;
