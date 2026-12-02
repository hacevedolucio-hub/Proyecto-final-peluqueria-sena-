const modelo = require('../../modelo/admin/NuevoAdminModelo');

class NuevoAdminControlador {
  registrarAdmin = async (req, res) => {
    try {
      const {
        tipoDocumento,
        numeroDocumento,
        nombres,
        direccion,
        telefono,
        correo,
        contrasena
      } = req.body;

      if (
        !tipoDocumento ||
        !numeroDocumento ||
        !nombres ||
        !direccion ||
        !telefono ||
        !correo ||
        !contrasena
      ) {
        return res.status(400).json({
          exito: false,
          mensaje:
            'Todos los campos son obligatorios (tipoDocumento, numeroDocumento, nombres, direccion, telefono, correo, contrasena)'
        });
      }

      const resultado = await modelo.registrarAdmin(
        tipoDocumento,
        numeroDocumento,
        nombres,
        direccion,
        telefono,
        correo,
        contrasena
      );

      return res.status(201).json({
        exito: true,
        mensaje: 'Administrador creado correctamente',
        datos: {
          idtrabajador: resultado.insertId,
          nombres,
          correo,
          rol: 'Admin',
          estado: 'Activo'
        }
      });
    } catch (error) {
      console.error('Error al crear administrador:', error);
      return res.status(500).json({
        exito: false,
        mensaje: 'Error al crear el administrador',
        error: error.message
      });
    }
  };
}

module.exports = new NuevoAdminControlador();