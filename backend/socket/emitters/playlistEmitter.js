import { getIO } from '../socket.js'
import { EVENTS } from '../events.js'

/**
     * Use in playlist handler
*/

export function emitTogglePlay(socket, playlistId, track, isPlaying) {
    socket.to(playlistId).emit(EVENTS.TOGGLE_PLAY, track, isPlaying)
}

export function emitProgressChanged(socket, playlistId, timeStampMs) {
    socket.to(playlistId).emit(EVENTS.PROGRESS_CHANGED, timeStampMs)
}

export function emitTrackChanged(socket, playlistId, trackId) {
    socket.to(playlistId).emit(EVENTS.TRACK_CHANGED, trackId)
}

export function emitPlaylistUpdated(socket, playlistId) {
    socket.to(playlistId).emit(EVENTS.PLAYLIST_UPDATED)
}

export function emitQueryPlayback(socket, playlistId) {
    socket.to(playlistId).emit(EVENTS.QUERY_PLAYBACK)
}

export function emitPlaybackData(socket, playlistId, playbackData)
{
    socket.to(playlistId).emit(EVENTS.PLAYBACK_DATA, playbackData);
}

//TODO: Handlers on song add/delete/jam stop