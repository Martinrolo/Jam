import { EVENTS } from '../events.js'

import { emitProgressChanged, emitTogglePlay, emitTrackChanged } from '../emitters/playlistEmitter.js'
import { getIO } from '../socket.js'

export function registerPlaylistHandlers(io, socket) {
    //Join jam room (key is playlistID)

    const onJoin = (playlistId) => {
        console.log("JOINING ROOM JAM: " + playlistId)
        socket.join(playlistId)
    }

    const onTrackChanged = (playlistId, trackId) => {
        console.log("TRACK CHANGED SERVER")
        emitTrackChanged(playlistId, trackId);
    }

    const onProgressChanged = (playlistId, timestampMs) => {
        console.log("PROGRESS CHANGED SERVER", playlistId, timestampMs);
        emitProgressChanged(playlistId, timestampMs);
    }

    const onTogglePlay = (playlistId, track, isPlaying) => {
        console.log("TOGGLE", playlistId, track, isPlaying)
        emitTogglePlay(playlistId, track, isPlaying)
    }

    socket.on(EVENTS.PLAYLIST_JOIN, onJoin)
    socket.on(EVENTS.TRACK_CHANGED, onTrackChanged)
    socket.on(EVENTS.PROGRESS_CHANGED, onProgressChanged)
    socket.on(EVENTS.TOGGLE_PLAY, onTogglePlay)
}