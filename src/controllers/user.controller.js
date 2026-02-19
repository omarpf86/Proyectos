import * as service from "../service/user.service.js"


export const getUser = async (req, res) => {
    try {
    const {email}= req.body         
        const user = await service.getUser(email)
        if (user) return user
        else res.json({ msg: 'Usuario no encontrado' })
    }
    catch (error) {
        throw new Error(error.message)                                                 
    }
}

export const githubResponse=async(req,res)=> {
    try{
        console.log(req.user)
        const {nombre,apellido,email,edad, password,isGithub}=req.user
        res.json({
            msg:"Usuario Logueado",
            user:{
            nombre,
            apellido,
            email,
            edad,
            //password, no deberia esta porque se viola el principio de minima exposicion
            isGithub
            }
        })

    }
    catch(error){
        throw new Error(error.message)
    }
}

export const register = async (req, res) => {
    try {
        const iduser = req.session.passport.user
        console.log ("en suer.controller-register",iduser)
        if(!iduser) res.status(401).json({ msg: 'user exist' })
        else res.redirect('/login')     
    }
    catch (error){ throw new Error (error.message)}
}

export const login = async (req, res) => {
    try {
        const userLogin=req.user //lo que estoy aprovechar que la seserialización ya cargo los datos en req.user entonces no es necesario hacer estas lineas 
                                 //const {email,password}=req.body    
                                 //const userLogin = await service.login(email, password) porque eso ya lo hizo passport
        console.log ("en user.controller-login",userLogin)   
        if (userLogin) { 
            const nombre=userLogin.nombre
            req.session.info = {
                loggedIn: true,
                contador: 1,
                username: nombre,
                admin: "userSession"
            }
            //res.json({ msg: 'Bienvenidos' })
            return res.redirect(`/profile-github?message=Bienvenido`)
        }
        else  return res.redirect('/login?message=Correo o contraseña incorrecta')
        
    }
    catch(error){throw new Error (error.message)}
}

 export const infoSession = async (req,res)=> {
     try {
        const cookies = req.cookies
        res.json({
            session: req.session,
            sessionid: req.sessionID,
            //n:console.log(req.cookies),
            cookies: req.cookies
        })
    }
    catch (error) {
        throw new Error (error.message)
    }
}

 export const visit= async (req,res)=> {
    try {
        if (req.session.info.loggedIn && req.session.info.contador++) {
            res.json({msg:`${req.session.info.username} ha visitado el sitio ${req.session.info.contador} veces`})
        }
        else return null
    }
    catch (error) {
        throw new Error(error.message)
     }
       
}

/*export const logout = async (req, res) => {
    try {
        req.session.destroy()
        res.json({ msg:'sesion cerrada'})
    }
    catch (error) {
        throw new Error(error.message)
    }
}*/

export const logout = async (req, res) => {
    try {
        req.session.destroy(err => {
            if (err) return res.status(500).json({ msg: 'Error al cerrar sesión' });

            // Eliminar la cookie del navegador
            res.clearCookie('connect.sid');

            //res.json({ msg: 'Sesión cerrada correctamente' });
            return res.redirect('/login?message=Sesion cerrada correctamente')
        });
    }
    catch (error) {
        throw new Error(error.message);
    }
}


/* Cuando usar res.json y cuando res.send

res.json()

    Este método convierte automáticamente un objeto JavaScript en JSON y configura el header Content-Type como application/json.

    Es el método recomendado cuando estás devolviendo datos estructurados, como un objeto o arreglo, especialmente en APIs REST.

res.json({
  msg: "Usuario Logueado",
  user: { nombre, apellido, email, edad, password, isGithub }
})

Esto le dice al cliente (por ejemplo, Postman, Swagger o el frontend) que la respuesta es JSON y puede ser interpretada como tal.
🔸 res.send()

    Es más general: puede enviar strings, buffers, objetos, etc.

    Si le pasás un objeto, también lo convierte a JSON, pero no garantiza el Content-Type correcto tan explícitamente como res.json().

    Es útil si querés enviar texto plano, HTML o algún tipo de respuesta no estructurada.

res.send({
  msg: "Usuario Logueado",
  user: { nombre, apellido, email, edad, password, isGithub }
})

Esto funciona igual que res.json() en la mayoría de los casos, pero res.json() es más explícito y semánticamente más adecuado para APIs.
✅ ¿Cuál usar en tu caso?

Tu código es parte de una respuesta de autenticación y está enviando un objeto, así que lo más adecuado es seguir usando res.json(). Es claro, semántico y estandarizado para APIs RESTful.

¿Querés que revisemos el flujo completo de autenticación con GitHub o estás armando algo con Passport y GitHubStrategy?
Tú dijiste:
ejemplo de un caso en el que se deba usar res.send y no se pueda usar res.json?
ChatGPT Plus

¡Excelente! Hay muy pocos casos donde no se pueda usar res.json(), pero sí hay algunos donde res.send() es más apropiado o incluso necesario. Te dejo un par de ejemplos reales donde res.send() es la opción correcta y res.json() no serviría o no sería lo ideal:
🧪 1. Enviar texto plano (no JSON)

res.send("Hola mundo");

    🔹 Esto devuelve un texto plano (text/plain), no un objeto.

    ❌ Si usaras res.json("Hola mundo"), lo que recibirías sería "Hola mundo" con comillas, porque el string sería tratado como un JSON válido, y el cliente lo interpretaría diferente.

🧪 2. Enviar un HTML directamente

res.send(`
  <html>
    <body>
      <h1>Bienvenido</h1>
    </body>
  </html>
`);

    🔹 Perfecto para respuestas donde querés renderizar contenido directamente sin un motor de vistas como EJS o Handlebars.

    ❌ res.json() no sirve acá, porque te convertiría el HTML a un string JSON, lo cual rompería el propósito de renderizarlo como HTML.

🧪 3. Enviar un Buffer (por ejemplo, una imagen o archivo)

const fs = require('fs');
const img = fs.readFileSync('./logo.png');
res.send(img);

    🔹 Esto es útil si estás enviando archivos binarios (imágenes, PDFs, etc.).

    ❌ res.json() no sabe cómo manejar Buffers correctamente para ese tipo de contenido.

🧪 4. Finalizar una respuesta sin contenido

res.sendStatus(204); // No Content

    🔹 Equivalente a res.status(204).send(), útil cuando no querés enviar nada, solo un código HTTP.

    ❌ res.json() no tiene mucho sentido acá, ya que no vas a enviar JSON.

✅ Conclusión

Usá res.json() cuando estás devolviendo objetos o arreglos que el frontend va a interpretar como JSON.

Usá res.send() cuando:

    estás mandando texto plano,

    HTML,

    archivos binarios,

    o simplemente querés una respuesta sin cuerpo.

*/