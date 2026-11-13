import { authenticationRouter } from './authenticationRouter.js'
import { playlistRouter } from './playlistRouter.js'
import { Router } from 'express'

// Use all these routes in the router
let apiRouter = Router()
  .use('/', authenticationRouter)
  .use('/', playlistRouter)

export { apiRouter }