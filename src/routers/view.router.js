import { Router } from 'express'
import { validateLogin } from "../middkewares/validateLogin.js"


const router = Router()

router.get('/register', (req, res) => {
    res.render("register")
})

/*router.get('/profile', (req, res) => {
    res.render("profile")
})*/

router.get('/profile-github',validateLogin, (req, res) => {
    console.log("req.user",req.user)
    const user= req.user.toObject() // como el objeto tiene el formato de mongoose y no de java script, necesito pasarlo a un objeto plano por eso uso el metodo to object
    res.render("profile-git", {user})
})

router.get('/login', (req, res) => {
    res.render("login")
})

export default router 