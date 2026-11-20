import { getIO } from '../socket.js'
import { EVENTS } from '../events.js'

/**
     * Use in playlist handler
*/
export function emitPlaylistUpdated(playlistId, payload) {
    getIO().to(playlistId).emit(EVENTS.PLAYLIST_UPDATED, payload)
}

export function emitTogglePlay(playlistId, track, isPlaying) {
    getIO().to(playlistId).emit(EVENTS.TOGGLE_PLAY, track, isPlaying)
}

export function emitProgressChanged(playlistId, timeStampMs) {
    getIO().to(playlistId).emit(EVENTS.PROGRESS_CHANGED, timeStampMs)
}

//TODO: Handlers on song add/delete/jam stop