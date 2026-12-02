const dbService = require('../bd/Conexion');

class EliminarHorarioAdminModelo {
  static async eliminarHorario(idHorario) {
    try {
      await dbService.query('DELETE FROM reghorarios WHERE idHorario = ?', [
        idHorario
      ]);

      const resultado = await dbService.query(
        'DELETE FROM horarios WHERE idHorario = ?',
        [idHorario]
      );

      return resultado;
    } catch (err) {
      throw new Error(`Error al eliminar el horario: ${err.message}`);
    }
  }
}

module.exports = EliminarHorarioAdminModelo;