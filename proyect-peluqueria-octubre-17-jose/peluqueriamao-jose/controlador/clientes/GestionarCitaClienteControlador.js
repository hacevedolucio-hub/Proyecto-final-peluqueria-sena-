const modelo = require('../../modelo/clientes/GestionarCitaClienteModelo');

class GestionarCitaClienteControlador {
  cancelarCita = async (req, res) => {
    try {
      const { idRegHorario } = req.params;
      const { estado } = req.body || {};

      if (!idRegHorario) {
        return res.status(400).json({
          exito: false,
          mensaje: 'Debe proporcionar el idRegHorario'
        });
      }

      const resultado = await modelo.cancelarCita(
        idRegHorario,
        estado || 'Cancelado'
      );

      if (resultado.affectedRows === 0) {
        return res.status(404).json({
          exito: false,
          mensaje: 'No se encontró el registro de cita/horario indicado'
        });
      }

      return res.status(200).json({
        exito: true,
        mensaje: 'Cita cancelada correctamente',
        datos: {
          idRegHorario: Number(idRegHorario),
          estado: estado || 'Cancelado'
        }
      });
    } catch (error) {
      console.error('Error al cancelar cita:', error);
      return res.status(500).json({
        exito: false,
        mensaje: 'Error al cancelar la cita',
        error: error.message
      });
    }
  };

  reprogramarCita = async (req, res) => {
    try {
      const { idRegHorario } = req.params;
      const { nuevoIdHorario } = req.body;

      if (!idRegHorario || !nuevoIdHorario) {
        return res.status(400).json({
          exito: false,
          mensaje: 'Debe proporcionar idRegHorario y nuevoIdHorario'
        });
      }

      const resultado = await modelo.reprogramarCita(
        idRegHorario,
        nuevoIdHorario
      );

      if (resultado.affectedRows === 0) {
        return res.status(404).json({
          exito: false,
          mensaje: 'No se encontró el registro de cita/horario indicado'
        });
      }

      return res.status(200).json({
        exito: true,
        mensaje: 'Cita reprogramada correctamente',
        datos: resultado
      });
    } catch (error) {
      console.error('Error al reprogramar cita:', error);
      return res.status(500).json({
        exito: false,
        mensaje: 'Error al reprogramar la cita',
        error: error.message
      });
    }
  };
}

module.exports = new GestionarCitaClienteControlador();