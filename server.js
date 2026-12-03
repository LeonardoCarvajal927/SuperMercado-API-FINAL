import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.js";
import productosRouter from "./routes/productos.js";

const app = express();

app.use(cors());
app.use(express.json());
app.set("json spaces", 2);

app.use("/auth", authRouter);
app.use("/productos", productosRouter);

app.use((req, res) => {
    res.status(404).json({ mensaje: "Ruta no encontrada" });
});

app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400) {
        return res.status(400).json({ mensaje: "El JSON enviado no es válido" });
    }
    res.status(500).json({ mensaje: "Error interno del servidor" });
});

const puerto = Number(process.env.PORT) || 3000;
app.listen(puerto, () => {
    console.log("Servidor listo en http://localhost:" + puerto);
});
