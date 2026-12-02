const modelo = require('../../modelo/admin/EliminarTrabajadorAdminModelo');

class EliminarTrabajadorAdminControlador {
  eliminarTrabajador = async (req, res) => {
    try {
      const { idTrabajador } = req.params;

      if (!idTrabajador) {
        return res.status(400).json({
          exito: false,
          mensaje: 'Debe proporcionar el idTrabajador'
        });
      }

      const resultado = await modelo.eliminarTrabajador(idTrabajador);

      if (resultado.affectedRows === 0) {
        return res.status(404).json({
          exito: false,
          mensaje: 'No se encontró un trabajador con ese idTrabajador'
        });
      }

      return res.status(200).json({
        exito: true,
        mensaje: 'Trabajador eliminado correctamente'
      });
    } catch (error) {
      console.error('Error al eliminar trabajador para admin:', error);
      return res.status(500).json({
        exito: false,
        mensaje: 'Error al eliminar el trabajador',
        error: error.message
      });
    }
  };
}

module.exports = new EliminarTrabajadorAdminControlador();