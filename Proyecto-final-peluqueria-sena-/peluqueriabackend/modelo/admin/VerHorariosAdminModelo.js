const dbService = require('../bd/Conexion');

class VerHorariosAdminModelo {
  static async buscarTodos(pag = 1, limit = 50) {
    const paginaActual = Math.max(1, parseInt(pag, 10) || 1);
    const limite = Math.max(1, parseInt(limit, 10) || 50);
    const desplazamiento = (paginaActual - 1) * limite;

    const query = `
      SELECT
        rh.idRegHorario,
        h.idHorario,
        t.idtrabajador,
        t.nombres AS nombresTrabajador,
        t.rol,
        h.fecha,
        h.horaInicio,
        h.horaFinal,
        h.estado AS estadoHorario,
        rh.estado AS estadoRegistro
      FROM reghorarios rh
      INNER JOIN trabajadores t
        ON rh.idTrabajador = t.idtrabajador
      INNER JOIN horarios h
        ON rh.idHorario = h.idHorario
      ORDER BY h.fecha DESC, h.horaInicio ASC
      LIMIT ? OFFSET ?
    `;

    try {
      const resultado = await dbService.query(query, [limite, desplazamiento]);
      return resultado.length > 0 ? resultado : [];
    } catch (err) {
      throw new Error(`Error al consultar los horarios del admin: ${err.message}`);
    }
  }
}

module.exports = VerHorariosAdminModelo;