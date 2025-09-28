import sql, { ConnectionPool, IResult, config as SqlConfig } from "mssql";
import { envs } from "../../config"; // Variables de entorno

/**
 * Construye la configuración base para conectarse a SQL Server.
 * Nota: el parámetro `database` es opcional para permitir conectar primero a 'master'.
 */
const buildConfig = (database?: string): SqlConfig => ({
  user: "sa", // Usuario por defecto de la imagen de SQL Server
  password: envs.MSSQL_SA_PASSWORD || "MY_STRONG_PASSWORD123!",
  server: envs.MSSQL_HOST || "localhost",
  database: database, // Puede ser undefined para conectar sin DB específica o usar 'master'
  port: 1433,
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
});

/**
 * Clase Singleton para manejar el Pool de Conexiones a MSSQL.
 */
export class MssqlConnection {
  private static pool: ConnectionPool | null = null;
  private static targetDb = envs.MSSQL_DATABASE || "mssql-db";

  private constructor() {}

  /** Inicializa la conexión a la base de datos (generalmente al inicio de la app). */
  public static async connect(): Promise<void> {
    try {
      if (MssqlConnection.pool) return; // Ya conectados

      // 1) Conectar a 'master' para garantizar que la DB objetivo exista
      const masterPool = await new sql.ConnectionPool(buildConfig("master")).connect();
      try {
        await MssqlConnection.ensureDatabaseExists(masterPool, MssqlConnection.targetDb);
      } finally {
        await masterPool.close();
      }

      // 2) Conectar a la base de datos objetivo
      MssqlConnection.pool = await new sql.ConnectionPool(buildConfig(MssqlConnection.targetDb)).connect();
      console.log(`MSSQL connected. Host=${envs.MSSQL_HOST || "localhost"} DB=${MssqlConnection.targetDb}`);

      // 3) Crear tablas si no existen
      await MssqlConnection.createTables();
    } catch (error) {
      console.error("MSSQL Database connection failed:", error);
      throw new Error("Could not connect to MSSQL database.");
    }
  }

  /** Cierra la conexión. */
  public static async disconnect(): Promise<void> {
    if (MssqlConnection.pool) {
      await MssqlConnection.pool.close();
      MssqlConnection.pool = null;
      console.log("MSSQL Database disconnected.");
    }
  }

  /** Ejecuta una consulta con parámetros para evitar inyección SQL. */
  public static async query<T>(
    queryText: string,
    params: { [key: string]: string | number | boolean | null } = {}
  ): Promise<T[]> {
    if (!MssqlConnection.pool) {
      throw new Error(
        "Database pool is not initialized. Call connect() first."
      );
    }

    const request = MssqlConnection.pool.request();

    // Mapear los parámetros al request de mssql
    for (const key in params) {
      if (params.hasOwnProperty(key)) {
        // El tipo de dato será inferido, si necesitas tipos explícitos, puedes refinar esto
        request.input(key, params[key]);
      }
    }

  const result: IResult<T> = await request.query(queryText);
  // Algunas operaciones (INSERT/UPDATE/DELETE) pueden no devolver recordset
  // a menos que se use OUTPUT. Aseguramos que siempre devolvemos un array.
  return (result.recordset ?? []) as T[];
  }

  /** Lógica para crear las tablas necesarias (solo la tabla de Usuarios para el autenticador). */
  // Dentro de MssqlConnection en mssql-database.ts

  private static async createTables(): Promise<void> {
    const createTableQuery = `
        IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Users' AND xtype='U')
        BEGIN
            CREATE TABLE Users (
                id INT IDENTITY(1,1) PRIMARY KEY,
                name NVARCHAR(100) NOT NULL,
                email NVARCHAR(100) NOT NULL UNIQUE,
                password NVARCHAR(100) NOT NULL,
                
                -- Campos adicionales del modelo de Mongo
                img NVARCHAR(255) NULL, -- NULL porque es opcional
                roles NVARCHAR(255) NOT NULL DEFAULT '["USER_ROLE"]', -- Usamos NVARCHAR para JSON/String

                -- Campos de control
                is_active BIT NOT NULL DEFAULT 1,
                created_at DATETIME NOT NULL DEFAULT GETDATE(),
                updated_at DATETIME NOT NULL DEFAULT GETDATE()
            );
            PRINT 'Table Users created.';
        END
    `;

    await MssqlConnection.query(createTableQuery);
  }

  /** Asegura que la base de datos objetivo exista (si no, la crea). */
  private static async ensureDatabaseExists(pool: ConnectionPool, dbName: string): Promise<void> {
    // Escapar nombre para bracketed identifier y string literal
    const bracketName = dbName.replace(/]/g, "]]" );
    const literalName = dbName.replace(/'/g, "''");
    const sqlText = `IF DB_ID(N'${literalName}') IS NULL CREATE DATABASE [${bracketName}]`;
    await pool.request().query(sqlText);
  }
}
