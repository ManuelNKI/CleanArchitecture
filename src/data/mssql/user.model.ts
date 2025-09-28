// Esto refleja las columnas de tu tabla MSSQL
export interface MssqlUserRecord {
    // MongoDB usa _id como ObjectId. En MSSQL usamos 'id' como el Primary Key,
    // que es un tipo numérico (INT) o un GUID, según lo definas.
    id: number; 
    
    // name: { type: String, required: true }
    name: string; 
    
    // email: { type: String, required: true, unique: true }
    email: string;
    
    // password: { type: String, required: true }
    password: string; // Almacenamos el hash de la contraseña

    // img: { type: String }
    img?: string; // Es opcional (similar a Mongo, donde se omite si no se proporciona)
    
    // roles: { type: [String], default: ['USER_ROLE'], enum: [...] }
    // En SQL, lo más simple es usar un array de strings serializado (JSON o CSV)
    // o una tabla de relación. Para la migración rápida, un string JSON es común.
    roles: string; // Almacenará un string JSON como '["USER_ROLE"]'

    // Campos de control adicionales que son una buena práctica en SQL
    is_active: boolean; // Similar a si la cuenta está verificada o deshabilitada.
    created_at: Date;
    updated_at: Date;
}