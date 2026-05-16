import express from "express";
import * as jose from "jose";
import cors from "cors";
import auth from "./routes/auth";
import ENV from "./ENV";

const app = express();
const SECRET = Uint8Array.from(Buffer.from(ENV.SECRET!, "base64"));
const PORT = 3000;

const checkJWT: express.RequestHandler = (req, res, next) => {
    const path_exceptions: Array<RegExp> = [ /\/auth.*/ ];
    if(!path_exceptions.some(rx => rx.test(req.path)) && !req.headers.authorization) {
        return res.json({ "status": 401, "message": "No token!" });
    } else if(path_exceptions.some(rx => rx.test(req.path))) {
        console.log(req.path);
        next();
    } else {
        jose.jwtVerify(req.headers.authorization!.split(" ")[1], SECRET)
            .then(verf => {
                console.log(verf);
                next();
            }).catch(err => {
                if(err instanceof jose.errors.JWTExpired) {
                    console.log("token was valid but has expired");
                    return res.json({ "status": 401, "message": "Expired token" });
                } else if(err instanceof jose.errors.JWTInvalid) {
                    console.log("malformed token (bad structure, missing claims, etc.)");
                    return res.json({ "status": 401, "message": "Malformed token" });
                } else if(err instanceof jose.errors.JWSInvalid) {
                    console.log("invalid signature or JWS structure");
                    return res.json({ "status": 401, "message": "Malformed token" });
                } else if(err instanceof jose.errors.JWSSignatureVerificationFailed) {
                    console.log("signature doesn't match (wrong secret, tampered token)");
                    return res.json({ "status": 401, "message": "Invalid token" });
                } else if(err instanceof jose.errors.JWTClaimValidationFailed) {
                    console.log("a claim check failed (iss, aud, nbf, etc.)");
                    return res.json({ "status": 401, "message": "Invalid claims" });
                } else {
                    return res.json({ "status": 500, "message": "Unexpected error" });
                }
            });
    }
}

// Middleware + Routers
app.use(cors());
app.use(express.json());
app.use(checkJWT);
app.use("/auth", auth);

app.get("/", (req, res) => {
    res.json({ "message": "Root working..." });
});

app.listen(PORT, () => {
    console.log(`listening on port ${PORT}`);
});
