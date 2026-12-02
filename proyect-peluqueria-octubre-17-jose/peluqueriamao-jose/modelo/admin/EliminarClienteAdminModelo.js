const dbService = require('../bd/Conexion');

class EliminarClienteAdminModelo {
  static async eliminarCliente(idCliente) {
    try {
      const resultado = await dbService.query(
        'DELETE FROM clientes WHERE idCliente = ?',
        [idCliente]
      );

      return resultado;
    } catch (err) {
      throw new Error(`Error al eliminar el cliente: ${err.message}`);
    }
  }
}

module.exports = EliminarClienteAdminModelo;