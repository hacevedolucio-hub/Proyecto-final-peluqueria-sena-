const modelo = require('../../modelo/trabajadores/EliminarHorarioModelo');

class EliminarHorarioControlador {
  eliminarHorario = async (req, res) => {
    try {
      const { idTrabajador, idHorario } = req.params;

      if (!idTrabajador || !idHorario) {
        return res.status(400).json({
          exito: false,
          mensaje: 'Debe proporcionar el idTrabajador y el idHorario'
        });
      }

      const resultado = await modelo.eliminarHorario(idTrabajador, idHorario);

      if (resultado.affectedRows === 0) {
        return res.status(404).json({
          exito: false,
          mensaje: 'No se encontró un horario asignado a ese trabajador para eliminar'
        });
      }

      return res.status(200).json({
        exito: true,
        mensaje: 'Horario eliminado correctamente'
      });
    } catch (error) {
      console.error('Error al eliminar horario:', error);
      return res.status(500).json({
        exito: false,
        mensaje: 'Error al eliminar el horario',
        error: error.message
      });
    }
  };
}

module.exports = new EliminarHorarioControlador();