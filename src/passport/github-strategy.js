import * as services from '../service/user.service.js';
import passport from "passport";
import { Strategy as GithubStrategy } from 'passport-github2';
import 'dotenv/config'

const strategyConfig = {
    clientID: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    callbackURL: process.env.CALLBACK_URL
 }

const registerOrLogin = async (accessToken, refreshToken, profile, done) => {
    try {
        console.log ("en github-strategy-registerOrLogin", profile)
        const email=profile._json.email ?? ''
        const completeName=profile._json.name ?? ''
        const completeNamePart= completeName.split(' ')
        const nombre = completeNamePart[0] || 'GitHubUser';
        const apellido = completeNamePart.slice(1).join(' ') || 'isGithubUser'; //La explicacion esta abajo
        const user = await services.getUser(email)
        if (user) return done(null, user);// si existe el usuario en nuestra base de datos, con esta liena se ejecuta el callback url
        const newUser = await services.register({
          nombre,
          apellido,
          email,
          password:' ',
          isGithub:true  
        }); // si el usuario no esta en nuestra base de datos entonces se lo registra..ya no guardamos password pero por el modelo ponemos un string vacio
        return done(null, newUser);
    } catch (error) {
        console.log(error);
        return done(error);
    }
};


passport.use('github', new GithubStrategy(strategyConfig,registerOrLogin));


passport.serializeUser((user, done) => {
    done(null, user._id)
});

passport.deserializeUser(async (id, done) => {
    try {
        const user = await services.getUserById(id);
        return done(null, user);
    } catch (error) {
        done(error)
    }
});



/*
Línea por línea
1. const first_name = completeNamePart[0] || 'GitHubUser';

    completeNamePart[0]: toma la primera palabra del nombre completo → se asume que es el "primer nombre".

    || 'GitHubUser': si no hay nada (es undefined o una cadena vacía), se usa 'GitHubUser' como valor por defecto.

📌 Ejemplo:

// Si el nombre es 'Juan Manuel de Rosas'
completeNamePart = ['Juan', 'Manuel', 'de', 'Rosas'];
first_name = 'Juan';

// Si el nombre está vacío
completeNamePart = [''];
first_name = 'GitHubUser';

2. const last_name = completeNamePart.slice(1).join(' ') || 'isGithubUser';
Desglosemos esto:

    completeNamePart.slice(1): corta el array a partir del índice 1, es decir, todo lo que no sea el primer nombre.

        Si ['Juan', 'Manuel', 'de', 'Rosas'] → ['Manuel', 'de', 'Rosas']

        Si ['Juan'] → []

    .join(' '): une esas palabras con espacios en blanco.

        ['Manuel', 'de', 'Rosas'] → 'Manuel de Rosas'

        [] → '' (string vacío)

    || 'isGithubUser': si no hay apellido, se usa ese string por defecto.

📌 Ejemplo:

// Nombre completo: "Juan Manuel de Rosas"
completeNamePart = ['Juan', 'Manuel', 'de', 'Rosas'];
last_name = 'Manuel de Rosas';

// Nombre completo: "Juan"
completeNamePart = ['Juan'];
last_name = 'isGithubUser';


*/ 