const dbService = require('../bd/Conexion');

class EditarHorarioAdminModelo {
  static async editarHorario(idHorario, { fecha, horaInicio, horaFinal, estado }) {
    try {
      const campos = [];
      const valores = [];

      if (fecha !== undefined) {
        campos.push('fecha = ?');
        valores.push(fecha);
      }
      if (horaInicio !== undefined) {
        campos.push('horaInicio = ?');
        valores.push(horaInicio);
      }
      if (horaFinal !== undefined) {
        campos.push('horaFinal = ?');
        valores.push(horaFinal);
      }
      if (estado !== undefined) {
        campos.push('estado = ?');
        valores.push(estado);
      }

      if (campos.length === 0) {
        return { affectedRows: 0, sinCampos: true };
      }

      valores.push(idHorario);

      const query = `
        UPDATE horarios
        SET ${campos.join(', ')}
        WHERE idHorario = ?
      `;

      const resultado = await dbService.query(query, valores);
      return resultado;
    } catch (err) {
      throw new Error(`Error al editar el horario: ${err.message}`);
    }
  }
}

module.exports = EditarHorarioAdminModelo;