import { Router } from "express";
import { AuthController } from "./controller";
import { AuthDatasourceImple, AuthRepositoryImpl } from "../../infrastructure";
import { AuthMiddleware } from "../middlewares/auth.middleware";
import path from "path";


export class AuthRoutes {

    static get routes(): Router {
        const router = Router();

        const datasource = new AuthDatasourceImple();

        //aquí se crea la instancia del repositorio
        const authRepository = new AuthRepositoryImpl(datasource);

        // aquí se inyecta la dependencia
        const controller = new AuthController(authRepository);

        //aquí se definen las rutas para servir las vistas HTML
        router.get('/login', (req, res) => {
            res.sendFile(path.join(__dirname, '../views/login.html'));
        });
        
        router.get('/register', (req, res) => {
            res.sendFile(path.join(__dirname, '../views/register.html'));
        });

        //aquí se definen las rutas de la API
        //cuando se manda una serie de argumentos se puede oviar y solo manda por referencia la funcion
        router.post('/login', controller.loginUser);
        router.post('/register', controller.registerUser);
        router.get('/session', controller.getSession); // Obtener info de sesión del Singleton
        router.post('/logout', controller.logout); // Limpiar sesión del Singleton
        router.get('/', [AuthMiddleware.validateJWT], controller.getUsers);

        return router;
    }

}