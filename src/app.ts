import { envs } from "./config";
// 🛑 ELIMINAR: import { MongoDatabase } from "./data/mongodb"; 
// ✅ AGREGAR: Importa tu nuevo módulo de conexión a MSSQL
import { MssqlConnection } from "./data/mssql/mssql-database"; 
import { AppRoutes } from "./presentation/routes";
import { Server } from "./presentation/server";



(() => {
    main();
})()

async function main() {
    // 🛑 ELIMINAR el bloque de conexión a MongoDB
    /*
    await MongoDatabase.connect({
        dbName: envs.MONGO_DB_NAME,
        mongoUrl: envs.MONGO_URL
    });
    */

    // ✅ AGREGAR: Inicializa la conexión a SQL Server
    try {
        await MssqlConnection.connect();
        console.log('Application successfully connected to SQL Server.');
    } catch (error) {
        // Manejo de error si la conexión falla antes de iniciar el servidor
        console.error('FATAL ERROR: Could not connect to the database.', error);
        // Opcional: Detener la aplicación si la DB es crítica
        process.exit(1); 
    }
    
    // Inicia el servidor de la aplicación una vez que la DB esté lista
    new Server({
        port: envs.PORT,
        routes: AppRoutes.routes
    }).start();
}