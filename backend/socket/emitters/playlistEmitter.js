import { getIO } from '../index.js'
import { EVENTS } from '../events.js'

/**
     * Use in playlist handler
*/
export function emitPlaylistUpdated(playlistId, payload) {
    getIO().to(playlistId).emit(EVENTS.PLAYLIST_UPDATED, payload)
}