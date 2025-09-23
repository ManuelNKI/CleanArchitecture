import { Router } from "express";
import { AuthController } from "./controller";
import { AuthDatasourceImple, AuthRepositoryImpl } from "../../infrastructure";
import { AuthMiddleware } from "../middlewares/auth.middleware";


export class AuthRoutes {

    static get routes(): Router {
        const router = Router();

        const datasource = new AuthDatasourceImple();

        //aquí se crea la instancia del repositorio
        const authRepository = new AuthRepositoryImpl(datasource);

        // aquí se inyecta la dependencia
        const controller = new AuthController(authRepository);

        //aquí se definen las rutas
        //cuando se manda una serie de argumentos se puede oviar y solo manda por referencia la funcion
        router.post('/login', controller.loginUser);
        router.post('/register', controller.registerUser);
        router.get('/', [AuthMiddleware.validateJWT], controller.getUsers);

        return router;
    }

}