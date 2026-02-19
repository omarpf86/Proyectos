/*Este codigo que habia hecho lo reeplazo

export const validateLogin = (req, res, next) => {
    console.log("en validateLogin", req.user)
    const user=req.user  //como al registrar el usuario ya se realiza la deserializacion en forma automatica usar solamente req.user esta no me sirve para permitir el ingreso solo a los usuarios logueados debido a que un usuario registrado tambien podria entrar al endpoint. En este caso el req.user esta disponibble porque al usar session y passpor.sesion con el registros se genera la session
    if(user.isGithub){ next () }
    if (req.session.info && req.session.info.loggedIn) next()
    else res.send ('no esta autorizado')       
}  por el que sigue*/

export const validateLogin = (req, res, next) => {
    const user = req.user;

    if (user?.isGithub) return next();

    if (req.session?.info?.loggedIn) return next();

    return res.status(401).send('No está autorizado');
}

/* 
¿Qué significa el signo de pregunta (?.)?

Este operador se llama encadenamiento opcional u optional chaining. Permite acceder a propiedades de un objeto sin que JavaScript arroje un error si una de esas propiedades no existe.
Ejemplo:

const user = undefined;
console.log(user.isGithub); // ❌ Error: Cannot read properties of undefined
console.log(user?.isGithub); // ✅ undefined (no rompe el programa)

🔹 ¿Dónde se usa en el código que te pasé?

if (user?.isGithub) return next();
if (req.session?.info?.loggedIn) return next();

¿Qué hace?

    user?.isGithub:

        Si user existe, evalúa user.isGithub.

        Si user no existe (undefined o null), no rompe el programa, simplemente devuelve undefined, y el if no se cumple.

    req.session?.info?.loggedIn:

        Verifica de forma segura si la sesión tiene la estructura:

        req.session = {
          info: {
            loggedIn: true
          }
        }

        Si en algún punto session o info no existen, devuelve undefined en lugar de arrojar un error.

🔹 ¿Por qué eso le da "robustez"?

Porque evita errores como este:

TypeError: Cannot read properties of undefined (reading 'isGithub')

Esto puede pasar si por alguna razón:

    req.user no está definido.

    req.session no existe o se venció.

    Alguien llama el endpoint sin autenticarse.

En aplicaciones reales (especialmente en producción), una función que lanza un error puede tirar abajo el servidor o dar un mal manejo de sesión, por eso se protege con ?..
✅ En resumen

    El ?. te protege contra errores de acceso a propiedades de objetos posiblemente undefined.

    La "robustez" se refiere a que el código sigue funcionando sin errores fatales en condiciones inesperadas.

    Este patrón es una buena práctica moderna en JavaScript (desde ES2020).



*/