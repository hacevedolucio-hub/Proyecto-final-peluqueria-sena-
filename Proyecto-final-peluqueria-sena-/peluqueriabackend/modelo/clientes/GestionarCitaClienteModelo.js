const dbService = require('../bd/Conexion');

class GestionarCitaClienteModelo {
  static async cancelarCita(idRegHorario, estado = 'Cancelado') {
    try {
      const consulta = `
        SELECT idRegHorario, idHorario, estado
        FROM reghorarios
        WHERE idRegHorario = ?
      `;
      const actual = await dbService.query(consulta, [idRegHorario]);

      if (!actual || actual.length === 0) {
        return { affectedRows: 0 };
      }

      const resultado = await dbService.query(
        'UPDATE reghorarios SET estado = ? WHERE idRegHorario = ?',
        [estado, idRegHorario]
      );

      return {
        affectedRows: resultado.affectedRows,
        idHorario: actual[0].idHorario
      };
    } catch (err) {
      throw new Error(`Error al cancelar la cita: ${err.message}`);
    }
  }

  static async reprogramarCita(idRegHorario, nuevoIdHorario) {
    try {
      const consulta = `
        SELECT idRegHorario, idHorario, estado
        FROM reghorarios
        WHERE idRegHorario = ?
      `;
      const actual = await dbService.query(consulta, [idRegHorario]);

      if (!actual || actual.length === 0) {
        return { affectedRows: 0 };
      }

      const resultado = await dbService.query(
        'UPDATE reghorarios SET idHorario = ?, estado = ? WHERE idRegHorario = ?',
        [nuevoIdHorario, 'Activo', idRegHorario]
      );

      return {
        affectedRows: resultado.affectedRows,
        horarioAnterior: actual[0].idHorario,
        nuevoIdHorario
      };
    } catch (err) {
      throw new Error(`Error al reprogramar la cita: ${err.message}`);
    }
  }
}

module.exports = GestionarCitaClienteModelo;