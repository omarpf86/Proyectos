import { Router } from "express"
const router = Router()

import { register,login, logout, visit,githubResponse, infoSession } from '../controllers/user.controller.js'
import { validateLogin } from "../middkewares/validateLogin.js"
import passport from "passport"

router.post('/register', passport.authenticate('register'), register)
router.post('/login', passport.authenticate('login'),login)


router.get('/register-github', passport.authenticate('github',{scope:['user:email']}))

router.get('/profile', passport.authenticate('github',{
  failureRedirect:'/login',
  successRedirect:'/profile-github',
  passReqToCallback:true
}))

/*router.get('/profile', passport.authenticate('github', { failureRedirect: '/login' }), (req, res) => {
  // solo una respuesta
  res.redirect('/profile-github');
});*/

router.get('/logout', logout)

router.get('/secret-endpoint',validateLogin, visit)

router.get ('/info',validateLogin, infoSession)


export default router


/*Para mirar
Recomendación para mejorar un poco:

Aunque funcione así, es una buena idea separar el callback de la ruta del perfil (por claridad, mantenimiento, y semántica). Por ejemplo:

    En GitHub configura el callback como:

http://localhost:8080/api/auth/github/callback

    En el código:

// Inicia autenticación
router.get('/register-github', passport.authenticate('github', { scope: ['user:email'] }));

// Callback que GitHub usa
router.get('/auth/github/callback',
  passport.authenticate('github', { failureRedirect: '/login' }),
  (req, res) => {
    res.redirect('/api/profile');
  }
);

// Ruta protegida para ver el perfil
function isAuthenticated(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect('/login');
}

router.get('/profile', isAuthenticated, (req, res) => {
  res.send(`Hola ${req.user.first_name || 'usuario'}, ¡todo en orden!`);
});

🧩 Pero si no querés cambiar nada en GitHub y tu callback ya es /api/profile, entonces:

router.get('/register-github', passport.authenticate('github', { scope: ['user:email'] }));

router.get('/profile',
  passport.authenticate('github', { failureRedirect: '/login' }),
  (req, res) => {
    res.send(`Hola ${req.user.first_name || 'usuario'}, ¡estás autenticado!`);
  }
);

Y ya estás bien así 👌


-----------------------------------------------------------------------------------------------------------------*/

/*Si en la pagina de creacion de la app en git hub yo elije la opcion only in this account a la siguiente pregunta:.. Where can this GitHub App be installed?

    Only on this account

    Any account
    
 e igual puedo ingresar a la app atraves de git hub con varias cuentas. La rta de chat gpt fue:
 
 
Lo que estás viendo SÍ es la creación de una GitHub App, no de una OAuth App

Por eso te aparece la sección:

    Where can this GitHub App be installed?

        Only on this account

        Any account

Entonces:

    Sí, tenés razón: esa opción aparece porque estás creando una GitHub App, no una OAuth App.

    Y eso coincide con lo que te dije antes: esa opción solo aparece al crear una GitHub App, no una OAuth App.

¿Pero entonces por qué lograste iniciar sesión con otra cuenta?

Porque no estás usando esa GitHub App en tu código con Passport. Estás usando una OAuth App.
¿Cómo saber qué estás usando?
1. Si en tu código usás esto:

passport.use(new GitHubStrategy({
  clientID,
  clientSecret,
  callbackURL
}, verifyCallback));

Entonces estás usando una OAuth App, que:

    Se registra en: https://github.com/settings/developers

    Permite autenticar a cualquier usuario de GitHub.

    No tiene esa pregunta de "Only on this account / Any account".

2. En cambio, una GitHub App:

    Se registra en: https://github.com/settings/apps

    Sirve para automatizar acciones sobre repositorios (crear issues, leer commits, hacer deployments, etc.).

    Puede autenticar usuarios, pero no se usa directamente con passport-github2, sino con otro flujo más complejo.

    Sí tiene esa pregunta de "Only on this account / Any account".

Conclusión clara:

    Estás confundiendo GitHub Apps (más poderosas, con instalación en cuentas) con OAuth Apps (simples, para login).

    Para autenticación con Passport, lo que usás y necesitas es una OAuth App.

    Por eso, aunque creaste una GitHub App con la opción "Only on this account", tu app web probablemente esté funcionando con una OAuth App distinta, registrada en https://github.com/settings/developers.




    */ 