// =================================================
// LÓGICA JAVASCRIPT - DASHBOARD ADMIN (indexadmin.html)
// =================================================

const API_ADMIN_DASHBOARD_URL = "http://localhost:3333";

function obtenerTokenAdminDashboard() {
    return localStorage.getItem("tokenAdmin") || localStorage.getItem("tokenSena") || "";
}

async function actualizarMetricasAdmin() {
    const tarjetas = document.querySelectorAll(".tarjeta-metrica .valor");
    if (!tarjetas || tarjetas.length === 0) return;

    try {
        const headers = { "Content-Type": "application/json" };
        const token = obtenerTokenAdminDashboard();
        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }

        const respuesta = await fetch(`${API_ADMIN_DASHBOARD_URL}/seguridad/verHorarios`, {
            method: "GET",
            headers
        });

        if (!respuesta.ok) {
            return;
        }

        const data = await respuesta.json();
        const registros = Array.isArray(data.datos)
            ? data.datos
            : (Array.isArray(data.horarios) ? data.horarios : (Array.isArray(data) ? data : []));

        if (registros.length > 0 && tarjetas[0]) {
            tarjetas[0].textContent = String(registros.length);
        }
    } catch (error) {
        console.warn("No se pudo actualizar métricas desde /seguridad/verHorarios:", error);
    }
}

document.addEventListener("DOMContentLoaded", actualizarMetricasAdmin);