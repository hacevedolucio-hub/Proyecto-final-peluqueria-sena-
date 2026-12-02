const modelo = require('../../modelo/admin/EditarHorarioAdminModelo');

class EditarHorarioAdminControlador {
  editarHorario = async (req, res) => {
    try {
      const { idHorario } = req.params;
      const { fecha, horaInicio, horaFinal, estado } = req.body;

      if (!idHorario) {
        return res.status(400).json({
          exito: false,
          mensaje: 'Debe proporcionar el idHorario'
        });
      }

      const resultado = await modelo.editarHorario(idHorario, {
        fecha,
        horaInicio,
        horaFinal,
        estado
      });

      if (resultado.sinCampos) {
        return res.status(400).json({
          exito: false,
          mensaje: 'Debe enviar al menos un campo para actualizar (fecha, horaInicio, horaFinal o estado)'
        });
      }

      if (resultado.affectedRows === 0) {
        return res.status(404).json({
          exito: false,
          mensaje: 'No se encontró un horario con ese idHorario'
        });
      }

      return res.status(200).json({
        exito: true,
        mensaje: 'Horario actualizado correctamente'
      });
    } catch (error) {
      console.error('Error al editar horario para admin:', error);
      return res.status(500).json({
        exito: false,
        mensaje: 'Error al editar el horario',
        error: error.message
      });
    }
  };
}

module.exports = new EditarHorarioAdminControlador();