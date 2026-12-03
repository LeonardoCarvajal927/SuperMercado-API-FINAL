
export function validarProducto(datos, parcial = false) {

    const errores = {};

    if (datos === null || typeof datos !== "object" || Array.isArray(datos)) {
        errores.general = "Debes enviar un objeto JSON válido.";
        return errores;
    }

    if (!parcial || datos.nombre !== undefined) {

        if (typeof datos.nombre !== "string" || (datos.nombre.trim() === "" || datos.nombre.trim().length > 100)) {
            errores.nombre = "El nombre es obligatorio.";
        }

    }

    if (!parcial || datos.precio !== undefined) {

        if (typeof datos.precio !== "number" ||
            !Number.isFinite(datos.precio) ||
            datos.precio < 0 || datos.precio > 99999999.99) {

            errores.precio = "El precio debe ser mayor o igual a cero.";

        }

    }

    if (!parcial || datos.stock !== undefined) {

        if (typeof datos.stock !== "number" ||
            !Number.isInteger(datos.stock) ||
            datos.stock < 0 || datos.stock > 2147483647) {

            errores.stock = "El stock debe ser un entero mayor o igual a cero.";

        }

    }

    if (parcial &&
        datos.nombre === undefined &&
        datos.precio === undefined &&
        datos.stock === undefined) {

        errores.general = "Debes enviar al menos un campo válido.";

    }

    return errores;

}
