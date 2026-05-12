import {Router} from "express"
import { validateRegisterUser ,validateLoginUser} from "../validators/auth.validator.js"
import {googleCallBack, login, register} from "../controller/auth.controller.js"
import passport from "passport"
const router = Router()

router.post("/register",validateRegisterUser,register)

router.post("/login",validateLoginUser,login)

router.get("/google",
    passport.authenticate("google",{scope:["profile","email"]}))

router.get("/google/callback",
    passport.authenticate("google", {session:false}),
    googleCallBack
)

export default router