
import express from "express";
import { db } from "../db.js";
import { verificarToken, soloAdmin } from "../middlewares/verificarToken.js";
import { validarProducto } from "../validaciones/productos.js";

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const [productos] = await db.query(
            "SELECT * FROM productos"
        );

        res.status(200).json(productos);

    } catch (error) {
        res.status(500).json({
            mensaje: "Error en la base de datos"
        });
    }
});

router.get("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({
                errores: {
                    id: "El ID debe ser un entero positivo."
                }
            });
        }

        const [productos] = await db.query(
            "SELECT * FROM productos WHERE id = ?",
            [id]
        );

        if (productos.length === 0) {
            return res.status(404).json({
                mensaje: "Producto no encontrado"
            });
        }

        res.status(200).json(productos[0]);

    } catch (error) {
        res.status(500).json({
            mensaje: "Error en la base de datos"
        });
    }
});

router.post("/", verificarToken, async (req, res) => {
    try {
        const errores = validarProducto(req.body);

        if (Object.keys(errores).length > 0) {
            return res.status(400).json({
                errores: errores
            });
        }

        const { nombre, precio, stock } = req.body;

        const [resultado] = await db.query(
            "INSERT INTO productos (nombre, precio, stock) VALUES (?, ?, ?)",
            [nombre.trim(), precio, stock]
        );

        res.status(201).json({
            id: resultado.insertId,
            nombre: nombre.trim(),
            precio: precio,
            stock: stock
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error en la base de datos"
        });
    }
});

router.put("/:id", verificarToken, async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({
                errores: {
                    id: "El ID debe ser un entero positivo."
                }
            });
        }

        const errores = validarProducto(req.body);

        if (Object.keys(errores).length > 0) {
            return res.status(400).json({
                errores: errores
            });
        }

        const [productos] = await db.query(
            "SELECT * FROM productos WHERE id = ?",
            [id]
        );

        if (productos.length === 0) {
            return res.status(404).json({
                mensaje: "Producto no encontrado"
            });
        }

        const { nombre, precio, stock } = req.body;

        await db.query(
            "UPDATE productos SET nombre = ?, precio = ?, stock = ? WHERE id = ?",
            [nombre.trim(), precio, stock, id]
        );

        res.status(200).json({
            id: id,
            nombre: nombre.trim(),
            precio: precio,
            stock: stock
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error en la base de datos"
        });
    }
});

router.patch("/:id", verificarToken, async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({
                errores: {
                    id: "El ID debe ser un entero positivo."
                }
            });
        }

        const errores = validarProducto(req.body, true);

        if (Object.keys(errores).length > 0) {
            return res.status(400).json({
                errores: errores
            });
        }

        const [productos] = await db.query(
            "SELECT * FROM productos WHERE id = ?",
            [id]
        );

        if (productos.length === 0) {
            return res.status(404).json({
                mensaje: "Producto no encontrado"
            });
        }

        const anterior = productos[0];

        const nombre = req.body.nombre === undefined
            ? anterior.nombre
            : req.body.nombre.trim();

        const precio = req.body.precio === undefined
            ? Number(anterior.precio)
            : req.body.precio;

        const stock = req.body.stock === undefined
            ? anterior.stock
            : req.body.stock;

        await db.query(
            "UPDATE productos SET nombre = ?, precio = ?, stock = ? WHERE id = ?",
            [nombre, precio, stock, id]
        );

        res.status(200).json({
            id: id,
            nombre: nombre,
            precio: precio,
            stock: stock
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error en la base de datos"
        });
    }
});

router.delete("/:id", verificarToken, soloAdmin, async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({
                errores: {
                    id: "El ID debe ser un entero positivo."
                }
            });
        }

        const [resultado] = await db.query(
            "DELETE FROM productos WHERE id = ?",
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Producto no encontrado"
            });
        }

        res.status(204).send();

    } catch (error) {
        res.status(500).json({
            mensaje: "Error en la base de datos"
        });
    }
});

export default router;
