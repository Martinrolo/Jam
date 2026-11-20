import { getIO } from '../socket.js'
import { EVENTS } from '../events.js'

/**
     * Use in playlist handler
*/

export function emitTogglePlay(playlistId, track, isPlaying) {
    getIO().to(playlistId).emit(EVENTS.TOGGLE_PLAY, track, isPlaying)
}

export function emitProgressChanged(playlistId, timeStampMs) {
    getIO().to(playlistId).emit(EVENTS.PROGRESS_CHANGED, timeStampMs)
}

export function emitTrackChanged(playlistId, trackId) {
    getIO().to(playlistId).emit(EVENTS.TRACK_CHANGED, trackId)
}

export function emitPlaylistUpdated(playlistId) {
    getIO().to(playlistId).emit(EVENTS.PLAYLIST_UPDATED)
}

//TODO: Handlers on song add/delete/jam stop