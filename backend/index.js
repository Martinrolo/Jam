import cors from 'cors'
import express from 'express'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { apiRouter } from './routes/api.js'
import { initSocket } from './socket/socket.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../.env') })

const SERVER_PORT = process.env.PORT || 8888;
const SOCKET_PORT = 4000

initSocket(SOCKET_PORT);
const app = express();

app.use(cors({ origin: true }));
app.use(express.json());
app.use("/", apiRouter)

app.listen(SERVER_PORT, '0.0.0.0', () => {
    console.log(`Server listening on ${SERVER_PORT}`);
});

