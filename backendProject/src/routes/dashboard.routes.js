import {Router} from "express"
import {authMiddleware} from "../middlewares/auth.middleware"
import { getChannelStats } from "../controllers/dashboard.controller"


const dashboardRoute=Router()

dashboardRoute.route("/dashboard-satus").get(authMiddleware,getChannelStats)

export {dashboardRoute}