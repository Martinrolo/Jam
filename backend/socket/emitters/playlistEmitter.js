import { getIO } from '../index.js'
import { EVENTS } from '../events.js'

/**
     * Use in router requests
*/
export function emitPlaylistUpdated(playlistId, payload) {
    getIO().to(playlistId).emit(EVENTS.PLAYLIST_UPDATED, payload)
}