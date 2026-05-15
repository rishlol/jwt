import * as jose from "jose"
import dotenv from "dotenv";
import express from "express";

dotenv.config();

const SECRET = process.env.SECRET ?? `8AAbvQnkJt/wMtcJMJiqalUifCtmkWS1FZJS2aZBTn4="`
const PORT = 3000;
const app = express();

app.use(express.json());

app.get("/", (req, res, next) => {
    res.json({ "message": "Root working..." });
    next();
});

/* curl localhost:3000/auth -d '{"user": "test", "pass": "testpass"}' -H "Content-Type: application/json" */
app.post("/auth", (req, res) => {
    console.log(req.body);
    res.end();
})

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
