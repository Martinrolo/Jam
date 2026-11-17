import { authenticationRouter } from './authenticationRouter.js'
import { playerRouter } from './playerRouter.js'
import { playlistRouter } from './playlistRouter.js'
import { searchRouter } from './searchRouter.js'
import { Router } from 'express'

// Use all these routes in the router
let apiRouter = Router()
  .use('/', authenticationRouter)
  .use('/', playlistRouter)
  .use('/', searchRouter)
  .use('/', playerRouter)


export { apiRouter }