import express from "express";
import auth from "./routes/auth";

const PORT = 3000;
const app = express();

// Middleware + Routers
app.use(express.json());
app.use("/auth", auth);

app.get("/", (req, res) => {
    res.json({ "message": "Root working..." });
});

app.listen(PORT, () => {
    console.log(`listening on port ${PORT}`);
});
