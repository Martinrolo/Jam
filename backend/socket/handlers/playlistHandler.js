import { EVENTS } from '../events.js'

export function registerPlaylistHandlers(io, socket) {
    const onJoin = (playlistId) => {
        console.log("JOINING JAM: " + playlistId)
        socket.join(playlistId)
    }

    socket.on(EVENTS.PLAYLIST_JOIN, onJoin)
}