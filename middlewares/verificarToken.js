
import jwt from "jsonwebtoken";

export function verificarToken(req, res, next) {

    const encabezado = req.headers.authorization;

    if (!encabezado || !encabezado.startsWith("Bearer ")) {
        return res.status(401).json({
            mensaje: "Debes enviar un token válido"
        });
    }

    const token = encabezado.split(" ")[1];

    try {

        const datos = jwt.verify(token, process.env.JWT_SECRET);

        req.usuario = datos;

        next();

    } catch (error) {

        res.status(401).json({
            mensaje: "Token inválido o vencido"
        });

    }

}

export function soloAdmin(req, res, next) {

    if (req.usuario?.rol !== "admin") {
        return res.status(403).json({
            mensaje: "Solo los administradores pueden realizar esta acción"
        });
    }

    next();

}
