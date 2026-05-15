import * as jose from "jose"
import dotenv from "dotenv";
import express from "express";
import auth from "./routes/auth";

dotenv.config();

// CREATE TABLE users ( user text primary key, pwdhash text not null);

const SECRET = process.env.SECRET ?? null
const PORT = 3000;

const app = express();

app.use(express.json());
app.use("/auth", auth);

app.get("/", (req, res) => {
    res.json({ "message": "Root working..." });
});

app.listen(PORT, () => {
    console.log(`listening on port ${PORT}`);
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
