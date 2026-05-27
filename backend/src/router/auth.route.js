import {Router} from "express"
import { validateRegisterUser ,validateLoginUser} from "../validators/auth.validator.js"
import {getMe, googleCallBack, login, register} from "../controller/auth.controller.js"
import passport from "passport"
import { authenticateUser } from "../middlewares/auth.middleware.js"
const router = Router()

router.post("/register",validateRegisterUser,register)

router.post("/login",validateLoginUser,login)

router.get("/google",
    passport.authenticate("google",{scope:["profile","email"]}))

router.get("/google/callback",
    passport.authenticate("google", {session:false}),
    googleCallBack
)

router.get("/me",authenticateUser,getMe)

export default router