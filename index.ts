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
