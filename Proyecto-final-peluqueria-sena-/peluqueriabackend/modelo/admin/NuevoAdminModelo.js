const dbService = require('../bd/Conexion');
const bcrypt = require('bcrypt');

class NuevoAdminModelo {
  // Función para que el admin cree otro administrador
  static async registrarAdmin(tipoD, ndoc, nom, dir, tel, email, contras) {
    const query = `
      INSERT INTO trabajadores
      (tipoDocumento, numeroDocumento, nombres, direccion, telefono, correo, contrasena, rol, estado)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    try {
      const salto = 10;
      const contra = await bcrypt.hash(contras, salto);
      const rol = 'Admin';
      const estado = 'Activo';

      return await dbService.query(query, [
        tipoD,
        ndoc,
        nom,
        dir,
        tel,
        email,
        contra,
        rol,
        estado
      ]);
    } catch (err) {
      throw new Error(`Error al crear la cuenta de administrador: ${err.message}`);
    }
  }
}

module.exports = NuevoAdminModelo;