import cors from 'cors'
import express from 'express'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { apiRouter } from './routes/api.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../.env') })

const PORT = process.env.PORT || 8888;

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());
app.use("/", apiRouter)

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on ${PORT}`);
});

