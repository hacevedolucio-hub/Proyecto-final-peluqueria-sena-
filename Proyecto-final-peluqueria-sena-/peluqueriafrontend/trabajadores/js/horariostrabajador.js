// Ajusta la URL base y el prefijo si en peluqueria.js montaste RutasTrabajadores con algún prefijo (ej: "/api")
const API_URL = "http://localhost:3333";
const PREFIJO_RUTA = "";

// ID del trabajador activo (luego puedes tomarlo de localStorage cuando conectes el login)
let idTrabajadorActual = Number(localStorage.getItem("idTrabajador")) || 1;

// Datos de respaldo solo si el backend aún no está levantado
const horariosRespaldo = [
    { idRegHorario: 1, idHorario: 1, idTrabajador: 1, estado: "Inactivo" },
    { idRegHorario: 2, idHorario: 2, idTrabajador: 1, estado: "Inactivo" },
    { idRegHorario: 3, idHorario: 8, idTrabajador: 1, estado: "Activo" },
    { idRegHorario: 4, idHorario: 9, idTrabajador: 1, estado: "Activo" }
];

let horariosLista = [...horariosRespaldo];

const cuerpoTabla = document.getElementById("cuerpoTablaHorarios");
const btnRefrescar = document.getElementById("btnRefrescarHorarios");
const spanNombreTrabajador = document.getElementById("nombreTrabajador");
const divAvatarTrabajador = document.getElementById("avatarTrabajador");

function obtenerHeadersJson() {
    const headers = { "Content-Type": "application/json" };
    const token = localStorage.getItem("tokenTrabajador") || localStorage.getItem("tokenSena");
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }
    return headers;
}

// Muestra nombre e inicial del trabajador si ya vienen guardados tras el login
function actualizarCabeceraUsuario() {
    const nombreGuardado = localStorage.getItem("nombreTrabajador");
    if (nombreGuardado && spanNombreTrabajador) {
        spanNombreTrabajador.textContent = nombreGuardado;
        if (divAvatarTrabajador) {
            divAvatarTrabajador.textContent = nombreGuardado.trim().charAt(0).toUpperCase() || "T";
        }
    }
}

// Normaliza los campos por si la fila de MySQL viene en snake_case, camelCase o con alias del modelo
function normalizarHorario(item, indice) {
    const estadoRaw = item.estado ?? item.estadoRegistro ?? item.estado_registro ?? "Inactivo";
    const estadoNormalizado = String(estadoRaw).trim().toLowerCase() === "activo" ? "Activo" : "Inactivo";

    return {
        idRegHorario: item.idRegHorario ?? item.id_reghorario ?? item.id ?? (indice + 1),
        idHorario: item.idHorario ?? item.id_horario ?? item.id ?? (indice + 1),
        idTrabajador: item.idTrabajador ?? item.id_trabajador ?? idTrabajadorActual,
        fecha: item.fecha ?? "",
        horaInicio: item.horaInicio ?? item.hora_inicio ?? "",
        horaFinal: item.horaFinal ?? item.hora_final ?? "",
        estado: estadoNormalizado
    };
}

// Pinta las filas en la tabla de horarios.html
function renderizarHorarios(lista) {
    cuerpoTabla.innerHTML = "";

    if (!lista || lista.length === 0) {
        cuerpoTabla.innerHTML = `
            <tr>
                <td colspan="5">No hay horarios registrados para este trabajador.</td>
            </tr>
        `;
        return;
    }

    lista.forEach((raw, idx) => {
        const item = normalizarHorario(raw, idx);
        const esActivo = String(item.estado).toLowerCase() === "activo";
        const claseBadge = esActivo ? "activo" : "inactivo";
        const textoEstado = esActivo ? "Activo" : "Inactivo";

        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td>${item.idRegHorario}</td>
            <td>${item.idHorario}</td>
            <td>${item.idTrabajador}</td>
            <td><span class="badge ${claseBadge}">${textoEstado}</span></td>
            <td>
                <button type="button" class="btn-tabla editar">Editar</button>
                <button type="button" class="btn-tabla eliminar">Eliminar</button>
            </td>
        `;

        const btnEditar = fila.querySelector(".btn-tabla.editar");
        const btnEliminar = fila.querySelector(".btn-tabla.eliminar");

        btnEditar.addEventListener("click", () => {
            editarHorario(item.idTrabajador, item.idHorario, item.fecha, item.horaInicio, item.horaFinal);
        });

        btnEliminar.addEventListener("click", () => {
            eliminarHorario(item.idTrabajador, item.idHorario);
        });

        cuerpoTabla.appendChild(fila);
    });
}

// GET /trabajador/horariot/:id -> VerHorarioControlador.buscarTodo
async function cargarHorarios() {
    try {
        const respuesta = await fetch(`${API_URL}${PREFIJO_RUTA}/trabajador/horariot/${idTrabajadorActual}`, {
            headers: obtenerHeadersJson()
        });
        if (!respuesta.ok) {
            throw new Error(`HTTP ${respuesta.status}`);
        }

        const data = await respuesta.json();
        const registros = Array.isArray(data.datos) ? data.datos : (Array.isArray(data) ? data : []);
        horariosLista = registros;
        renderizarHorarios(horariosLista);
    } catch (error) {
        console.warn("No se pudo conectar al backend de horarios, usando datos de vista previa:", error);
        renderizarHorarios(horariosRespaldo);
    }
}

function normalizarFechaInput(valor) {
    if (!valor) return "";
    const limpio = String(valor).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(limpio)) {
        return limpio.slice(0, 10);
    }
    return limpio;
}

function normalizarHoraInput(valor) {
    if (!valor) return "";
    const limpio = String(valor).trim();
    const match = limpio.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (!match) return limpio;

    const hh = match[1].padStart(2, "0");
    const mm = match[2];
    const ss = match[3];
    return ss ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;
}

// PUT /usuario/:idTrabajador/horario/:idHorario -> EditarHorarioTrabajadorControlador.editarHorario
async function editarHorario(idTrabajador, idHorario, fechaActual = "", inicioActual = "", finActual = "") {
    const fechaSugerida = normalizarFechaInput(fechaActual) || "2026-11-30";
    const inicioSugerido = normalizarHoraInput(inicioActual) || "08:00";
    const finSugerido = normalizarHoraInput(finActual) || "12:00";

    const fechaInput = prompt("Ingresa la fecha (YYYY-MM-DD):", fechaSugerida);
    if (!fechaInput) return;

    const inicioInput = prompt("Ingresa la hora de inicio (HH:MM o HH:MM:SS):", inicioSugerido);
    if (!inicioInput) return;

    const finInput = prompt("Ingresa la hora final (HH:MM o HH:MM:SS):", finSugerido);
    if (!finInput) return;

    const fecha = normalizarFechaInput(fechaInput);
    const horaInicio = normalizarHoraInput(inicioInput);
    const horaFinal = normalizarHoraInput(finInput);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
        alert("La fecha debe tener el formato YYYY-MM-DD (ejemplo: 2026-11-30).");
        return;
    }

    const regexHora = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
    if (!regexHora.test(horaInicio) || !regexHora.test(horaFinal)) {
        alert("Las horas deben tener formato HH:MM o HH:MM:SS (ejemplo: 08:00 y 12:00).");
        return;
    }

    if (horaFinal <= horaInicio) {
        alert("La hora final debe ser posterior a la hora de inicio.");
        return;
    }

    try {
        const respuesta = await fetch(`${API_URL}${PREFIJO_RUTA}/usuario/${idTrabajador}/horario/${idHorario}`, {
            method: "PUT",
            headers: obtenerHeadersJson(),
            body: JSON.stringify({ fecha, horaInicio, horaFinal })
        });

        const data = await respuesta.json();
        if (!respuesta.ok || data.exito === false) {
            alert(data.mensaje || "No se pudo actualizar el horario.");
            return;
        }

        alert(data.mensaje || "Horario actualizado correctamente.");
        await cargarHorarios();
    } catch (error) {
        console.error("Error al editar horario:", error);
        alert("Error de conexión con el servidor al intentar editar el horario.");
    }
}

// DELETE /usuario/:idTrabajador/horario/:idHorario -> EliminarHorarioControlador.eliminarHorario
async function eliminarHorario(idTrabajador, idHorario) {
    const confirmar = confirm(`¿Seguro que deseas eliminar el horario #${idHorario} del trabajador #${idTrabajador}?`);
    if (!confirmar) return;

    try {
        const respuesta = await fetch(`${API_URL}${PREFIJO_RUTA}/usuario/${idTrabajador}/horario/${idHorario}`, {
            method: "DELETE",
            headers: obtenerHeadersJson()
        });

        const data = await respuesta.json();
        if (!respuesta.ok || data.exito === false) {
            alert(data.mensaje || "No se pudo eliminar el horario.");
            return;
        }

        alert(data.mensaje || "Horario eliminado correctamente.");
        await cargarHorarios();
    } catch (error) {
        console.error("Error al eliminar horario:", error);
        alert("Error de conexión con el servidor al intentar eliminar el horario.");
    }
}

if (btnRefrescar) {
    btnRefrescar.addEventListener("click", cargarHorarios);
}

document.addEventListener("DOMContentLoaded", () => {
    actualizarCabeceraUsuario();
    cargarHorarios();
});