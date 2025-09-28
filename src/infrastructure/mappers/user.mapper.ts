import { CustomError, UserEntity } from "../../domain";

export class UserMapper {
    static userEntityFromObject(object: { [key: string]: any }): UserEntity {
        // 1. Desestructuración de campos
        const { 
            id,       // ✅ MSSQL usa 'id' (numérico)
            _id,      // 🛑 MongoDB usa '_id' (ya no lo usaremos)
            name, 
            email, 
            password, 
            roles     // ⚠️ Este campo necesita un manejo especial
        } = object;

        // 2. Validación y manejo de ID
        // Solo verificamos 'id' ya que MSSQL será la única fuente.
        if ( !id ) { 
            throw CustomError.badRequest('User id is required');
        }

        // 3. Validación de campos requeridos
        if ( !name ) throw CustomError.badRequest('User name is required');
        if ( !email ) throw CustomError.badRequest('User email is required');
        if ( !password ) throw CustomError.badRequest('User password is required');
        
        // 4. Transformación del campo 'roles'
        let userRoles: string[] = ['USER_ROLE']; // Default fallback

        // Si el campo 'roles' existe, debemos asegurarnos de que sea un array de strings.
        // Como en MSSQL lo guardamos como un string JSON, debemos parsearlo.
        if (roles) {
            try {
                // El resultado de la DB es un string JSON (ej: '["ADMIN_ROLE"]')
                const parsedRoles = JSON.parse(roles); 
                
                if (Array.isArray(parsedRoles) && parsedRoles.every(r => typeof r === 'string')) {
                    userRoles = parsedRoles;
                } else {
                    // Si el parseo falla o el formato es incorrecto, usamos el default o lanzamos error
                    console.warn(`Roles for user ${email} are malformed in DB. Using default.`);
                }
            } catch (error) {
                // Error al parsear el JSON. Advertir y usar el default.
                console.warn(`Failed to parse roles JSON for user ${email}. Using default.`);
            }
        }
        
        if ( userRoles.length === 0 ) throw CustomError.badRequest('User roles are required');
        
        // 5. Creación de la Entidad de Dominio
        return new UserEntity(
            // ✅ Usamos 'id' de MSSQL (o lo convertimos a string si UserEntity espera string)
            (typeof id === 'number' ? id.toString() : id), 
            name,
            email,
            password,
            userRoles // ✅ Usamos el array de roles transformado
        );
    }
}