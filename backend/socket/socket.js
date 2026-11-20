import { Server } from 'socket.io'
import { registerPlaylistHandlers } from './handlers/playlistHandler.js'

let io

export function initSocket(httpServer) {
    io = new Server(httpServer, {
        cors: {
            origin: process.env.NODE_ENV === 'production'
                ? true                        // same origin in production
                : 'http://localhost:5173'     // Vite dev server
        }
    })

    io.on('connection', (socket) => {
        registerPlaylistHandlers(io, socket)

        socket.on('disconnect', () => {
            console.log('user disconnected')
        })
    })

    return io
}

/**
 * Use IO in handlers to emit/receive events
 *
 * @example
 * getIO().to(playlistId).emit('someEvent', data)
 */
export function getIO() {
    if (!io) throw new Error('Socket.IO not initialized. Call initSocket() first.')
    return io
}