const modelo = require('../../modelo/admin/EliminarClienteAdminModelo');

class EliminarClienteAdminControlador {
  eliminarCliente = async (req, res) => {
    try {
      const { idCliente } = req.params;

      if (!idCliente) {
        return res.status(400).json({
          exito: false,
          mensaje: 'Debe proporcionar el idCliente'
        });
      }

      const resultado = await modelo.eliminarCliente(idCliente);

      if (resultado.affectedRows === 0) {
        return res.status(404).json({
          exito: false,
          mensaje: 'No se encontró un cliente con ese idCliente'
        });
      }

      return res.status(200).json({
        exito: true,
        mensaje: 'Cliente eliminado correctamente'
      });
    } catch (error) {
      console.error('Error al eliminar cliente para admin:', error);
      return res.status(500).json({
        exito: false,
        mensaje: 'Error al eliminar el cliente',
        error: error.message
      });
    }
  };
}

module.exports = new EliminarClienteAdminControlador();