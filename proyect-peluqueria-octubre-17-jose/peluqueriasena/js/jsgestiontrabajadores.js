// =================================================
// LÓGICA JAVASCRIPT - GESTIÓN DE TRABAJADORES (ADMIN)
// =================================================

const API_ADMIN_URL = "http://localhost:3333";

const formTrabajador = document.getElementById("formRegistrarTrabajador");
const mensajeDiv = document.getElementById("mensajeRegistroTrabajador");
const btnGuardar = document.getElementById("btnGuardarTrabajador");

function mostrarMensajeTrabajador(texto, esError = false) {
    if (!mensajeDiv) return;
    mensajeDiv.textContent = texto;
    mensajeDiv.style.color = esError ? "#b91c1c" : "#15803d";
}

function obtenerTokenAdmin() {
    return localStorage.getItem("tokenAdmin") || localStorage.getItem("tokenSena") || "";
}

if (formTrabajador) {
    formTrabajador.addEventListener("submit", async (e) => {
        e.preventDefault();

        const payload = {
            t1: document.getElementById("tipoDocumento").value.trim(),
            t2: document.getElementById("numeroDocumento").value.trim(),
            t3: document.getElementById("nombres").value.trim(),
            t4: document.getElementById("direccion").value.trim(),
            t5: document.getElementById("telefono").value.trim(),
            t6: document.getElementById("correo").value.trim(),
            t7: document.getElementById("contrasena").value
        };

        if (btnGuardar) {
            btnGuardar.disabled = true;
            btnGuardar.textContent = "Guardando...";
        }
        mostrarMensajeTrabajador("Enviando registro al servidor...", false);

        try {
            const headers = { "Content-Type": "application/json" };
            const token = obtenerTokenAdmin();
            if (token) {
                headers["Authorization"] = `Bearer ${token}`;
            }

            const respuesta = await fetch(`${API_ADMIN_URL}/seguridad/crearTrabajador`, {
                method: "POST",
                headers,
                body: JSON.stringify(payload)
            });

            const data = await respuesta.json().catch(() => ({}));

            if (!respuesta.ok || data.exito === false) {
                mostrarMensajeTrabajador(
                    data.error || data.mensaje || data.message || `No se pudo registrar el trabajador (HTTP ${respuesta.status}).`,
                    true
                );
                return;
            }

            mostrarMensajeTrabajador(
                data.mensaje || data.message || "Trabajador registrado correctamente.",
                false
            );
            formTrabajador.reset();
            document.getElementById("rol").value = "Trabajador";
            document.getElementById("estado").value = "Activo";
        } catch (error) {
            console.error("Error al crear trabajador:", error);
            mostrarMensajeTrabajador("Error de conexión con localhost:3333 al registrar el trabajador.", true);
        } finally {
            if (btnGuardar) {
                btnGuardar.disabled = false;
                btnGuardar.textContent = "Guardar Trabajador";
            }
        }
    });
}