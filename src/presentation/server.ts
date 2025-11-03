import express, { Router } from 'express';


interface Options {
    port?: number;
    routes: Router;
}

//explicacion de dependencia explicita: Dependencia que se inyecta a traves del constructor
//explicacion de dependencia implicita: Dependencia que se crea dentro de la clase
//explicacion de inyeccion de dependencias: Patron de diseño que consiste en pasar las dependencias de una clase a través del constructor o métodos, en lugar de crear las dependencias dentro de la clase misma. Esto facilita la prueba y el mantenimiento del código, ya que las dependencias pueden ser fácilmente reemplazadas o modificadas sin cambiar la clase que las utiliza.

export class Server {

    // explicacion: readonly es para que no se pueda modificar despues de la inicializacion
    public readonly app = express();
    private readonly port: number;
    private readonly routes: Router;

    constructor(optinos: Options) {
        const { port = 3100, routes } = optinos;
        this.port = port;
        this.routes = routes;
    }

    async start() {

        //middleware para parsear el body de las peticiones
        this.app.use(express.json());

        this.app.use(express.urlencoded({ extended: true }));

        //ruta de inicio
        this.app.get('/', (req, res) => {
            res.send(`
                <!DOCTYPE html>
                <html lang="es">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Clean Architecture API</title>
                    <style>
                        * { margin: 0; padding: 0; box-sizing: border-box; }
                        body {
                            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            min-height: 100vh;
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            padding: 20px;
                        }
                        .container {
                            background: white;
                            border-radius: 20px;
                            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                            padding: 40px;
                            max-width: 500px;
                            text-align: center;
                        }
                        h1 { color: #333; margin-bottom: 20px; font-size: 32px; }
                        p { color: #666; margin-bottom: 30px; line-height: 1.6; }
                        .btn-group { display: flex; gap: 15px; justify-content: center; }
                        .btn {
                            padding: 12px 30px;
                            border-radius: 10px;
                            text-decoration: none;
                            font-weight: 600;
                            transition: transform 0.2s ease;
                        }
                        .btn:hover { transform: translateY(-2px); }
                        .btn-primary {
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                        }
                        .btn-secondary {
                            background: #f0f0f0;
                            color: #333;
                        }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <h1>🚀 Clean Architecture API</h1>
                        <p>Bienvenido a la API construida con Clean Architecture, TypeScript y MongoDB</p>
                        <div class="btn-group">
                            <a href="/api/auth/login" class="btn btn-primary">Iniciar Sesión</a>
                            <a href="/api/auth/register" class="btn btn-secondary">Registrarse</a>
                        </div>
                    </div>
                </body>
                </html>
            `);
        });

        //usar las rutas definidas
        this.app.use(this.routes);

        //iniciar el servidor en el puerto definido
        this.app.listen(this.port, () => {
            console.log(`Server is running on port ${this.port}`);
        });

    }
}


