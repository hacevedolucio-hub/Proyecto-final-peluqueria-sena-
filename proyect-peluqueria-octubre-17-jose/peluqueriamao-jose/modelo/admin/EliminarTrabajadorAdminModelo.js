const dbService = require('../bd/Conexion');

class EliminarTrabajadorAdminModelo {
  static async eliminarTrabajador(idTrabajador) {
    try {
      await dbService.query('DELETE FROM reghorarios WHERE idTrabajador = ?', [
        idTrabajador
      ]);

      const resultado = await dbService.query(
        'DELETE FROM trabajadores WHERE idtrabajador = ?',
        [idTrabajador]
      );

      return resultado;
    } catch (err) {
      throw new Error(`Error al eliminar el trabajador: ${err.message}`);
    }
  }
}

module.exports = EliminarTrabajadorAdminModelo;