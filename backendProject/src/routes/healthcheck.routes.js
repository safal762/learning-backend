import {Router} from "express"
import {authMiddleware} from "../middlewares/auth.middleware"
import { healthcheck } from "../controllers/healthCheck.controller"

const healthRoute=Router()

healthRoute.route("/health-check").get(healthcheck)

export {healthRoute}