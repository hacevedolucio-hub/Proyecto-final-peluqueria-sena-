const modelo = require('../../modelo/admin/VerHorariosAdminModelo');

class VerHorariosAdminControlador {
  obtenerHorarios = async (req, res) => {
    try {
      const { pag, limit } = req.query;
      const horarios = await modelo.buscarTodos(pag, limit);

      return res.status(200).json({
        exito: true,
        mensaje: 'Horarios obtenidos con exito',
        datos: horarios
      });
    } catch (error) {
      console.error('Error al obtener horarios para admin:', error);
      return res.status(500).json({
        exito: false,
        mensaje: 'Error al obtener los horarios',
        error: error.message
      });
    }
  };
}

module.exports = new VerHorariosAdminControlador();