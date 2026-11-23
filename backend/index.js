import cors from 'cors'
import express from 'express'
import http from 'http'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { apiRouter } from './routes/api.js'
import { initSocket } from './socket/socket.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../.env') })

const SERVER_PORT = process.env.PORT || 8888

const app = express()
const server = http.createServer(app)

initSocket(server) 

app.use(cors({ origin: true, credentials: true }));
app.use(express.json())

app.use('/api', apiRouter)
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }))

const distPath = path.join(__dirname, '../frontend/dist')
app.use(express.static(distPath))

app.use((req, res, next) => {
    if (req.method !== 'GET') return next()
    res.sendFile(path.join(distPath, 'index.html'))
})
server.listen(SERVER_PORT, '0.0.0.0', () => {
    console.log(`Server listening on ${SERVER_PORT}`)
})