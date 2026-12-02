// =================================================
// LÓGICA JAVASCRIPT DEL DASHBOARD
// ================================================= 

// 1. POBLAR DATOS DEL USUARIO EN LA INTERFAZ
// (Sabemos que está autorizado porque el script del <head> en el HTML ya lo verificó)
const usuarioStr = localStorage.getItem('usuarioSena');
let datosUsuario = null;

if (usuarioStr) {
    datosUsuario = JSON.parse(usuarioStr);
    
    // Mostrar nombre en el header (usa 'nombre' o la parte antes del '@' del correo)
    const nombreMostrar = datosUsuario.nombre || datosUsuario.nombres || datosUsuario.correo.split('@')[0];
    document.getElementById('nombreUsuarioDisplay').textContent = nombreMostrar;
    
    // Mostrar inicial en el avatar circular
    document.getElementById('inicialUsuario').textContent = nombreMostrar.charAt(0).toUpperCase();
}

// 2. FUNCIÓN PARA ABRIR/CERRAR MENÚ EN MÓVIL
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');
    
    sidebar.classList.toggle('active');
    overlay.classList.toggle('active');
}

// 3. FUNCIÓN PARA CERRAR SESIÓN (SEGURA)
function cerrarSesion() {
    // Limpiar almacenamiento de forma definitiva
    localStorage.removeItem('tokenSena');
    localStorage.removeItem('usuarioSena');
    
    // Redirigir al login usando 'replace' para borrar el historial y evitar el botón "Atrás"
    window.location.replace('login.html');
}

// 4. AJUSTE AUTOMÁTICO AL CAMBIAR TAMAÑO DE PANTALLA
// Si el usuario está en celular (menú abierto) y gira la pantalla o agranda la ventana,
// el menú se cierra automáticamente para adaptarse al modo escritorio.
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        document.getElementById('sidebar').classList.remove('active');
        document.getElementById('overlay').classList.remove('active');
    }
});

// 5. NAVEGACIÓN ENTRE SECCIONES DEL MENÚ LATERAL
function marcarEnlaceActivo(idActivo) {
    const enlaces = document.querySelectorAll('.sidebar-menu a');
    enlaces.forEach((enlace) => enlace.classList.remove('active'));

    const seleccionado = document.getElementById(idActivo);
    if (seleccionado) {
        seleccionado.classList.add('active');
    }
}

function obtenerIdCliente(usuarioObj) {
    if (!usuarioObj) return null;
    return usuarioObj.idcliente || usuarioObj.id || usuarioObj.id_cliente || null;
}

function obtenerIdRegistroHorario(item) {
    if (!item || typeof item !== 'object') return null;
    return item.idRegHorario || item.idreghorario || item.id_reg_horario || item.id || null;
}

async function cancelarCitaCliente(idRegHorario) {
    const tokenActual = localStorage.getItem('tokenSena');
    const contenedor = document.getElementById('contenido-tarjeta-dinamica');

    if (!idRegHorario) {
        alert('No se encontró el identificador del registro de horario.');
        return;
    }

    const confirmar = window.confirm('¿Seguro que deseas cancelar esta cita?');
    if (!confirmar) return;

    try {
        const respuesta = await fetch(`http://localhost:3333/cliente/cita/${idRegHorario}/cancelar`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                ...(tokenActual ? { 'Authorization': `Bearer ${tokenActual}` } : {})
            }
        });

        const data = await respuesta.json().catch(() => ({}));

        if (!respuesta.ok) {
            alert(`No se pudo cancelar la cita: ${data.message || respuesta.status}`);
            return;
        }

        alert('Cita cancelada correctamente.');
        if (contenedor) {
            cargarMisCitasEnContenedor(contenedor);
        }
    } catch (error) {
        alert('Error de conexión al intentar cancelar la cita.');
    }
}

async function reprogramarCitaCliente(idRegHorario) {
    const tokenActual = localStorage.getItem('tokenSena');
    const contenedor = document.getElementById('contenido-tarjeta-dinamica');

    if (!idRegHorario) {
        alert('No se encontró el identificador del registro de horario.');
        return;
    }

    const nuevaFechaHora = window.prompt('Ingresa la nueva fecha y hora (ej. 2026-12-01 10:00:00):');
    if (!nuevaFechaHora || !nuevaFechaHora.trim()) return;

    try {
        const respuesta = await fetch(`http://localhost:3333/cliente/cita/${idRegHorario}/reprogramar`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                ...(tokenActual ? { 'Authorization': `Bearer ${tokenActual}` } : {})
            },
            body: JSON.stringify({
                fechaHora: nuevaFechaHora.trim(),
                nuevaFechaHora: nuevaFechaHora.trim()
            })
        });

        const data = await respuesta.json().catch(() => ({}));

        if (!respuesta.ok) {
            alert(`No se pudo reprogramar la cita: ${data.message || respuesta.status}`);
            return;
        }

        alert('Cita reprogramada correctamente.');
        if (contenedor) {
            cargarMisCitasEnContenedor(contenedor);
        }
    } catch (error) {
        alert('Error de conexión al intentar reprogramar la cita.');
    }
}

async function cargarMisCitasEnContenedor(contenedor) {
    const idCliente = obtenerIdCliente(datosUsuario);
    const tokenActual = localStorage.getItem('tokenSena');

    if (!idCliente) {
        contenedor.innerHTML = `
            <p><strong>Estado actual:</strong> No tienes citas pendientes registradas.</p>
            <p><small>No se encontró un ID de cliente en la sesión actual.</small></p>
        `;
        return;
    }

    try {
        const respuesta = await fetch(`http://localhost:3333/usuario/horario/${idCliente}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                ...(tokenActual ? { 'Authorization': `Bearer ${tokenActual}` } : {})
            }
        });

        const data = await respuesta.json();

        if (!respuesta.ok) {
            contenedor.innerHTML = `
                <p><strong>Estado actual:</strong> No se pudieron consultar tus citas (${data.message || respuesta.status}).</p>
            `;
            return;
        }

        const registros = Array.isArray(data) ? data : (Array.isArray(data.datos) ? data.datos : (Array.isArray(data.horarios) ? data.horarios : []));

        if (registros.length === 0) {
            contenedor.innerHTML = `<p><strong>Estado actual:</strong> No tienes citas pendientes registradas.</p>`;
            return;
        }

        const itemsHtml = registros.map((item, idx) => {
            const idReg = obtenerIdRegistroHorario(item);
            const textoItem = typeof item === 'object' ? JSON.stringify(item) : String(item);
            const accionesHtml = idReg
                ? `
                    <div style="margin-top: 8px; display: flex; gap: 8px; flex-wrap: wrap;">
                        <button type="button" onclick="reprogramarCitaCliente('${idReg}')" style="padding: 6px 12px; cursor: pointer;">Reprogramar</button>
                        <button type="button" onclick="cancelarCitaCliente('${idReg}')" style="padding: 6px 12px; cursor: pointer; background-color: #b91c1c; color: #fff; border: none; border-radius: 4px;">Cancelar</button>
                    </div>
                `
                : '';

            return `<li style="margin-bottom: 12px;"><strong>Cita/Horario #${idx + 1}:</strong> ${textoItem}${accionesHtml}</li>`;
        }).join('');

        contenedor.innerHTML = `<ul>${itemsHtml}</ul>`;
    } catch (error) {
        contenedor.innerHTML = `
            <p><strong>Estado actual:</strong> No tienes citas pendientes registradas.</p>
            <p><small>Servidor en localhost:3333 no disponible en este momento.</small></p>
        `;
    }
}

async function cargarHistorialEnContenedor(contenedor) {
    const idCliente = obtenerIdCliente(datosUsuario);
    const tokenActual = localStorage.getItem('tokenSena');

    if (!idCliente) {
        contenedor.innerHTML = `<p><strong>Total de servicios:</strong> 0 servicios registrados por ahora.</p>`;
        return;
    }

    try {
        const respuesta = await fetch(`http://localhost:3333/usuario/horario/${idCliente}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                ...(tokenActual ? { 'Authorization': `Bearer ${tokenActual}` } : {})
            }
        });

        const data = await respuesta.json();

        if (!respuesta.ok) {
            contenedor.innerHTML = `<p><strong>Total de servicios:</strong> 0 servicios registrados por ahora.</p>`;
            return;
        }

        const registros = Array.isArray(data) ? data : (Array.isArray(data.datos) ? data.datos : (Array.isArray(data.horarios) ? data.horarios : []));
        const realizados = registros.filter((item) => {
            if (!item || typeof item !== 'object') return false;
            const estado = String(item.estado || item.estadoCita || item.estado_cita || '').toLowerCase();
            return estado.includes('realizado') || estado.includes('completado') || estado.includes('atendido') || estado.includes('finalizado');
        });

        if (realizados.length === 0) {
            contenedor.innerHTML = `<p><strong>Total de servicios:</strong> 0 servicios registrados por ahora.</p>`;
            return;
        }

        const itemsHtml = realizados.map((item, idx) => {
            const textoItem = typeof item === 'object' ? JSON.stringify(item) : String(item);
            return `<li style="margin-bottom: 8px;"><strong>Servicio #${idx + 1}:</strong> ${textoItem}</li>`;
        }).join('');

        contenedor.innerHTML = `
            <p><strong>Total de servicios realizados:</strong> ${realizados.length}</p>
            <ul>${itemsHtml}</ul>
        `;
    } catch (error) {
        contenedor.innerHTML = `<p><strong>Total de servicios:</strong> 0 servicios registrados por ahora.</p>`;
    }
}

async function desactivarCuentaCliente() {
    const idCliente = obtenerIdCliente(datosUsuario);
    const tokenActual = localStorage.getItem('tokenSena');
    const estadoElemento = document.getElementById('estado-accion-perfil');

    if (!idCliente) {
        if (estadoElemento) {
            estadoElemento.innerHTML = `<p><small>No se encontró el ID del cliente para desactivar la cuenta.</small></p>`;
        }
        return;
    }

    const confirmar = window.confirm('¿Seguro que deseas desactivar tu cuenta en Peluquería SENA?');
    if (!confirmar) return;

    if (estadoElemento) {
        estadoElemento.innerHTML = `<p><small>Procesando solicitud...</small></p>`;
    }

    try {
        const respuesta = await fetch(`http://localhost:3333/usuario/desactivar/${idCliente}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                ...(tokenActual ? { 'Authorization': `Bearer ${tokenActual}` } : {})
            }
        });

        const data = await respuesta.json().catch(() => ({}));

        if (!respuesta.ok) {
            if (estadoElemento) {
                estadoElemento.innerHTML = `<p style="color: #b91c1c;"><strong>No se pudo desactivar:</strong> ${data.message || respuesta.status}</p>`;
            }
            return;
        }

        if (datosUsuario) {
            datosUsuario.estado = 'Inactivo';
            localStorage.setItem('usuarioSena', JSON.stringify(datosUsuario));
        }

        mostrarSeccion('perfil');
        const nuevoEstadoElemento = document.getElementById('estado-accion-perfil');
        if (nuevoEstadoElemento) {
            nuevoEstadoElemento.innerHTML = `<p style="color: #15803d;"><strong>Cuenta desactivada correctamente.</strong></p>`;
        }
    } catch (error) {
        if (estadoElemento) {
            estadoElemento.innerHTML = `<p style="color: #b91c1c;"><strong>Error de conexión:</strong> No se pudo comunicar con localhost:3333.</p>`;
        }
    }
}

function construirDetallePerfil(usuarioObj) {
    if (!usuarioObj) {
        return '<p>No hay información de perfil disponible.</p>';
    }

    const nombreTexto = usuarioObj.nombres || usuarioObj.nombre || 'No disponible';
    const correoTexto = usuarioObj.correo || 'No disponible';
    const docTexto = (usuarioObj.tipoDocumento || usuarioObj.numeroDocumento)
        ? `${usuarioObj.tipoDocumento || ''} ${usuarioObj.numeroDocumento || ''}`.trim()
        : null;
    const telefonoTexto = usuarioObj.telefono || null;
    const direccionTexto = usuarioObj.direccion || null;
    const estadoTexto = usuarioObj.estado || null;

    let html = `
        <p><strong>Nombre:</strong> ${nombreTexto}</p>
        <p><strong>Correo:</strong> ${correoTexto}</p>
    `;

    if (docTexto) html += `<p><strong>Documento:</strong> ${docTexto}</p>`;
    if (telefonoTexto) html += `<p><strong>Teléfono:</strong> ${telefonoTexto}</p>`;
    if (direccionTexto) html += `<p><strong>Dirección:</strong> ${direccionTexto}</p>`;
    if (estadoTexto) html += `<p><strong>Estado:</strong> ${estadoTexto}</p>`;

    const estaDesactivado = String(estadoTexto || '').toLowerCase() === 'inactivo' || String(estadoTexto || '').toLowerCase() === 'desactivado';
    if (!estaDesactivado) {
        html += `
            <br>
            <button type="button" onclick="desactivarCuentaCliente()" style="padding: 8px 14px; cursor: pointer; background-color: #b91c1c; color: #ffffff; border: none; border-radius: 4px;">
                Desactivar Cuenta
            </button>
        `;
    }

    html += `<div id="estado-accion-perfil"></div>`;
    return html;
}

function mostrarSeccion(seccion) {
    const seccionInicio = document.getElementById('seccion-inicio');
    const seccionDinamica = document.getElementById('seccion-dinamica');

    if (seccion === 'inicio') {
        marcarEnlaceActivo('nav-inicio');
        seccionInicio.style.display = 'block';
        seccionDinamica.style.display = 'none';
        seccionDinamica.innerHTML = '';
        return;
    }

    seccionInicio.style.display = 'none';
    seccionDinamica.style.display = 'block';

    let titulo = '';
    let descripcion = '';
    let detalleExtra = '';
    let esCitas = false;
    let esHistorial = false;

    if (seccion === 'citas') {
        marcarEnlaceActivo('nav-citas');
        esCitas = true;
        titulo = 'Mis Citas';
        descripcion = 'Aquí podrás consultar y gestionar tus citas programadas en la Peluquería SENA.';
        detalleExtra = '<p>Consultando información de citas...</p>';
    } else if (seccion === 'historial') {
        marcarEnlaceActivo('nav-historial');
        esHistorial = true;
        titulo = 'Historial de Servicios';
        descripcion = 'Aquí se listarán los servicios y atenciones realizadas anteriormente.';
        detalleExtra = '<p>Consultando historial de servicios...</p>';
    } else if (seccion === 'perfil') {
        marcarEnlaceActivo('nav-perfil');
        titulo = 'Mi Perfil';
        descripcion = 'Información básica de tu cuenta de cliente en la Peluquería SENA.';
        detalleExtra = construirDetallePerfil(datosUsuario);
    }

    seccionDinamica.innerHTML = `
        <div class="welcome-banner">
            <h1>${titulo}</h1>
            <p>${descripcion}</p>
        </div>
        <div class="card">
            <div id="contenido-tarjeta-dinamica">${detalleExtra}</div>
            <br>
            <button type="button" onclick="mostrarSeccion('inicio')" style="padding: 8px 14px; cursor: pointer;">
                Volver a Inicio
            </button>
        </div>
    `;

    if (esCitas) {
        const contenedorCitas = document.getElementById('contenido-tarjeta-dinamica');
        cargarMisCitasEnContenedor(contenedorCitas);
    } else if (esHistorial) {
        const contenedorHistorial = document.getElementById('contenido-tarjeta-dinamica');
        cargarHistorialEnContenedor(contenedorHistorial);
    }

    // Cerrar menú en vista móvil al elegir una opción
    if (window.innerWidth <= 768) {
        document.getElementById('sidebar').classList.remove('active');
        document.getElementById('overlay').classList.remove('active');
    }
}

document.getElementById('nav-inicio')?.addEventListener('click', (e) => {
    e.preventDefault();
    mostrarSeccion('inicio');
});

document.getElementById('nav-citas')?.addEventListener('click', (e) => {
    e.preventDefault();
    mostrarSeccion('citas');
});

document.getElementById('nav-historial')?.addEventListener('click', (e) => {
    e.preventDefault();
    mostrarSeccion('historial');
});

document.getElementById('nav-perfil')?.addEventListener('click', (e) => {
    e.preventDefault();
    mostrarSeccion('perfil');
});