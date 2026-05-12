import express from "express"
import cookieParser  from "cookie-parser"
import morgan from "morgan"
import cors from "cors"
import authRouter from "./router/auth.route.js"
import productRouter from "./router/product.routes.js"
import passport from "passport"
import {Strategy as GoogleStrategy} from "passport-google-oauth20"
import {config} from "./config/config.js"


const app =express()

app.use(express.json())

app.use(morgan("dev"))
app.use(cookieParser())

// app.use(cors({
//     origin:"http://localhost:5173",
//     methods:["GET","POST","PUT","DELETE"],
//     credentials:true
// }))


app.use(passport.initialize())

passport.use(new GoogleStrategy({
    clientID:config.GOOGLE_CLIENT_ID,
    clientSecret:config.GOOGLE_CLIENT_SECRET,
    callbackURL:"/api/auth/google/callback"
},(accessToken,refreshToken,profile,done)=>{
    return done(null,profile)
}))

app.get("/",(req,res)=>{
    res.json({message:"server is running"})
})

app.use("/api/auth",authRouter)

app.use("/api/products",productRouter)

export default app