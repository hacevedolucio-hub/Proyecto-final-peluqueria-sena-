const modelo = require('../../modelo/admin/EliminarHorarioAdminModelo');

class EliminarHorarioAdminControlador {
  eliminarHorario = async (req, res) => {
    try {
      const { idHorario } = req.params;

      if (!idHorario) {
        return res.status(400).json({
          exito: false,
          mensaje: 'Debe proporcionar el idHorario'
        });
      }

      const resultado = await modelo.eliminarHorario(idHorario);

      if (resultado.affectedRows === 0) {
        return res.status(404).json({
          exito: false,
          mensaje: 'No se encontró un horario con ese idHorario'
        });
      }

      return res.status(200).json({
        exito: true,
        mensaje: 'Horario eliminado correctamente'
      });
    } catch (error) {
      console.error('Error al eliminar horario para admin:', error);
      return res.status(500).json({
        exito: false,
        mensaje: 'Error al eliminar el horario',
        error: error.message
      });
    }
  };
}

module.exports = new EliminarHorarioAdminControlador();