import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../db.js";

const router = express.Router();

function validarCuenta(datos, registro) {
    const errores = {};
    const email = datos?.email;
    const password = datos?.password;

    if (typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        email.trim().length > 100) {
        errores.email = "Debes escribir un correo electrónico válido.";
    }

    if (typeof password !== "string" || password === "") {
        errores.password = "La contraseña es obligatoria.";
    } else if (registro && password.length < 6) {
        errores.password = "La contraseña debe tener al menos 6 caracteres.";
    }

    return errores;
}

router.post("/registro", async (req, res) => {
    const errores = validarCuenta(req.body, true);
    if (Object.keys(errores).length > 0) {
        return res.status(400).json({ errores });
    }

    const email = req.body.email.trim().toLowerCase();
    const password = req.body.password;

    try {
        const [usuarios] = await db.query(
            "SELECT id FROM usuarios WHERE email = ?", [email]
        );

        if (usuarios.length > 0) {
            return res.status(409).json({
                errores: { email: "El correo ya está registrado." }
            });
        }

        const hash = await bcrypt.hash(password, 10);
        const [resultado] = await db.query(
            "INSERT INTO usuarios (email, password, rol) VALUES (?, ?, ?)",
            [email, hash, "usuario"]
        );

        res.status(201).json({
            id: resultado.insertId,
            email: email,
            rol: "usuario"
        });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                errores: { email: "El correo ya está registrado." }
            });
        }
        res.status(500).json({ mensaje: "Error en la base de datos" });
    }
});

router.post("/login", async (req, res) => {
    const errores = validarCuenta(req.body, false);
    if (Object.keys(errores).length > 0) {
        return res.status(400).json({ errores });
    }

    const email = req.body.email.trim().toLowerCase();
    const password = req.body.password;

    try {
        const [usuarios] = await db.query(
            "SELECT * FROM usuarios WHERE email = ?", [email]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({ mensaje: "Correo o contraseña incorrectos" });
        }

        const usuario = usuarios[0];
        const correcto = await bcrypt.compare(password, usuario.password);

        if (!correcto) {
            return res.status(401).json({ mensaje: "Correo o contraseña incorrectos" });
        }

        const token = jwt.sign(
            { id: usuario.id, rol: usuario.rol },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.status(200).json({ token });
    } catch (error) {
        res.status(500).json({ mensaje: "Error en el servidor" });
    }
});

export default router;
