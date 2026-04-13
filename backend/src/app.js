import express from "express"
import cookieParser  from "cookie-parser"
import morgan from "morgan"
import authRouter from "./router/auth.route.js"

const app =express()

app.use(express.json())
app.use(morgan("dev"))
app.use(cookieParser())


export default app