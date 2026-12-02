const dbService = require('../bd/Conexion');

class EliminarHorarioModelo {
  static async eliminarHorario(idTrabajador, idHorario) {
    try {
      // 1. Verificar que el horario pertenezca a ese trabajador en reghorarios
      const consultaRelacion = `
        SELECT idRegHorario, idHorario, idTrabajador
        FROM reghorarios
        WHERE idTrabajador = ? AND idHorario = ?
      `;
      const relacion = await dbService.query(consultaRelacion, [
        idTrabajador,
        idHorario
      ]);

      if (!relacion || relacion.length === 0) {
        return { affectedRows: 0 };
      }

      // 2. Eliminar primero de reghorarios (tabla hija)
      const eliminarReg = `
        DELETE FROM reghorarios
        WHERE idTrabajador = ? AND idHorario = ?
      `;
      const resultadoReg = await dbService.query(eliminarReg, [
        idTrabajador,
        idHorario
      ]);

      // 3. Verificar si queda algún otro registro en reghorarios con ese idHorario
      const otrosRegistros = await dbService.query(
        'SELECT idRegHorario FROM reghorarios WHERE idHorario = ?',
        [idHorario]
      );

      // 4. Si nadie más referencia ese idHorario, eliminarlo de horarios (tabla padre)
      if (!otrosRegistros || otrosRegistros.length === 0) {
        await dbService.query('DELETE FROM horarios WHERE idHorario = ?', [
          idHorario
        ]);
      }

      return resultadoReg;
    } catch (err) {
      throw new Error(`Error al eliminar el horario del trabajador: ${err.message}`);
    }
  }
}

module.exports = EliminarHorarioModelo;