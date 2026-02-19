import express from 'express'
import session from 'express-session'
import cookieParser from 'cookie-parser'
import handlebars from 'express-handlebars'
import { initMongoDB } from './db/database.js'
import userRouter from './routers/user.router.js'
import viewRouter from  './routers/view.router.js'
import MongoStore from 'connect-mongo'
import {_dirname} from './utils.js'
import 'dotenv/config'
import passport from 'passport'
import './passport/github-strategy.js'
import './passport/local-strategy.js'


const StoreConfig = {
    store: MongoStore.create({
        mongoUrl: process.env.MONGO_URL,
        crypto: { secret: process.env.SECRET_KEY },
        ttl:180
    }),
    secret: process.env.SECRET_KEY,
    resave: true,
    saveUninitialized: false,
    cookie: {maxAge:180000}
}

const app= express()

app.use(express.json());
app.use (express.urlencoded({extended:true}))
app.use(cookieParser());
app.use(session(StoreConfig));

app.use(passport.initialize());
app.use(passport.session());

app.engine('handlebars', handlebars.engine())
app.set('views', `${_dirname}/views`)
app.set ('view engine', 'handlebars')

initMongoDB();


app.use('/api',userRouter)
app.use('/',viewRouter) 

app.listen(8080,()=>console.log ("Servidor Ok puerto 8080"))

/*
En base al codigo que te pase mi pregunta es, el id de sesion se genera al inciarse el servidor o al registrarse o iniciar sesion?
ChatGPT dijo:
ChatGPT

El ID de sesión se genera cuando se crea una nueva sesión. En el contexto de tu aplicación, esto ocurre la primera vez que un cliente realiza una solicitud al servidor que utiliza middleware de sesión (express-session), incluso si el usuario no se ha registrado o iniciado sesión.
Flujo de generación del ID de sesión:

    Inicio del servidor:
        Al iniciar el servidor, no se genera ningún ID de sesión. Este se genera dinámicamente cuando un cliente realiza una solicitud que interactúa con el middleware de sesión.

    Primera interacción del cliente con el servidor:
        Cuando un cliente accede al servidor por primera vez y el middleware de sesión (app.use(session(StoreConfig))) intercepta la solicitud, Express verifica si la cookie de sesión (connect.sid) ya existe en el cliente.
        Si no existe:
            Se genera un nuevo ID de sesión.
            Se asigna al cliente en forma de una cookie (connect.sid).
            Se almacena la información asociada en el store configurado (en tu caso, MongoDB).
        Si ya existe:
            Express utiliza el ID de sesión de la cookie connect.sid enviada por el cliente para recuperar la información de la sesión existente del store.

    Registro o inicio de sesión del usuario:
        El registro o inicio de sesión no genera un nuevo ID de sesión.
        En lugar de eso, actualizas los datos asociados a la sesión existente (por ejemplo, al iniciar sesión, agregas el objeto req.session.info para almacenar información específica del usuario).

¿Cuándo se genera el ID de sesión en tu aplicación?

En tu caso, el ID de sesión se genera en el siguiente punto:

    Cuando el cliente accede por primera vez a cualquier ruta que pasa por el middleware de sesión, incluso antes de registrarse o iniciar sesión.

Por ejemplo:

    Si visitas http://localhost:8080/api/info por primera vez desde un navegador que no tiene la cookie connect.sid, se generará un nuevo ID de sesión y se enviará al cliente en la cookie de respuesta.
    Después de esto, el cliente reutilizará este ID de sesión en todas las solicitudes futuras.

Relación entre sesión y login/registro:

    Registro o login: Simplemente añade información del usuario (req.session.info) a una sesión ya existente, pero no genera un nuevo ID de sesión.
    La sesión y su ID son independientes del proceso de autenticación. Puedes tener una sesión activa sin que el usuario esté autenticado.

Ejemplo práctico:

    Cliente accede por primera vez:
        Visita http://localhost:8080/api/info.
        El middleware genera un nuevo ID de sesión y envía la cookie connect.sid al cliente.

    Respuesta de infoSession (antes de iniciar sesión):

{
    "session": {
        "cookie": {
            "originalMaxAge": 180000,
            "expires": "2025-01-22T21:22:09.576Z",
            "httpOnly": true,
            "path": "/"
        }
    },
    "sessionid": "abc123", // ID generado en esta solicitud
    "cookies": {}
}

Usuario inicia sesión:

    Realiza una solicitud POST a /api/login.
    El controlador login agrega datos específicos del usuario (como req.session.info) a la sesión.

Respuesta de infoSession (después de iniciar sesión):

    {
        "session": {
            "cookie": {
                "originalMaxAge": 180000,
                "expires": "2025-01-22T21:22:09.576Z",
                "httpOnly": true,
                "path": "/"
            },
            "info": {
                "loggedIn": true,
                "contador": 1,
                "username": "pepe20",
                "admin": "userSession"
            }
        },
        "sessionid": "abc123", // Mismo ID de sesión generado anteriormente
        "cookies": {
            "connect.sid": "s:abc123.signature"
        }
    }

Resumen:

    El ID de sesión se genera cuando el cliente interactúa por primera vez con el middleware de sesión.
    El registro o login no genera un nuevo ID de sesión, solo actualiza la información almacenada en la sesión existente.

Dijiste:
vos me decis que: el ID de sesión se genera cuando el cliente interactúa por primera vez con el middleware de sesión. Mi pregunta es esa interaccion no se genera al levantar el servidor?
ChatGPT dijo:
ChatGPT

No, el ID de sesión no se genera al levantar el servidor. Se genera cuando el cliente hace una solicitud al servidor que pasa a través del middleware de sesión (app.use(session(StoreConfig))).

El levantamiento del servidor (cuando ejecutas app.listen(...)) simplemente inicializa tu aplicación y configura el middleware. Hasta que un cliente (por ejemplo, un navegador o Postman) envíe una solicitud, no hay interacción con el middleware de sesión y, por lo tanto, no se crea ningún ID de sesión.
Por qué el ID de sesión no se genera al levantar el servidor:

    Middleware de sesión inactivo hasta que haya una solicitud:
    El middleware de sesión (express-session) solo se ejecuta cuando una solicitud lo atraviesa. Sin una solicitud del cliente, el middleware no tiene motivo para crear un ID de sesión ni almacenar datos en el store.

    El servidor está "esperando" solicitudes:
    Cuando el servidor se levanta con app.listen(8080), simplemente comienza a escuchar en el puerto 8080, pero no realiza ninguna operación por sí mismo.

Ejemplo práctico:

    Levantar el servidor:
        Ejecutas tu servidor (node server.js o npm start).
        El servidor queda en modo escucha en http://localhost:8080.
        Ningún ID de sesión se genera en este momento porque no hay solicitudes.

    Cliente realiza la primera solicitud:
        Un navegador accede a http://localhost:8080/api/info.
        En este punto:
            El middleware de sesión se ejecuta.
            Detecta que el cliente no tiene una cookie connect.sid.
            Genera un nuevo ID de sesión.
            Almacena los datos iniciales de la sesión en el store (MongoDB, en tu caso).
            Envía la cookie connect.sid al cliente.

    La respuesta incluirá algo como esto:

    {
        "session": {
            "cookie": {
                "originalMaxAge": 180000,
                "expires": "2025-01-22T21:22:09.576Z",
                "httpOnly": true,
                "path": "/"
            }
        },
        "sessionid": "abc123", // ID de sesión generado
        "cookies": {
            "connect.sid": "s:abc123.signature"
        }
    }

    Cliente realiza solicitudes posteriores:
        Las solicitudes posteriores enviarán la cookie connect.sid al servidor.
        El middleware recuperará la sesión asociada a ese ID desde el store.
        El ID de sesión no cambia (a menos que la sesión expire o se destruya).

Resumen:

El ID de sesión no se genera al levantar el servidor, sino cuando:

    Un cliente realiza una solicitud al servidor.
    Esa solicitud pasa por el middleware de sesión y no tiene un ID de sesión existente.

Si no hay clientes conectados, no se generará ningún ID de sesión aunque el servidor esté levantado.


*/