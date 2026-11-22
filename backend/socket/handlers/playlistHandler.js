import { EVENTS } from '../events.js'

import { emitPlaylistUpdated, emitProgressChanged, emitTogglePlay, emitTrackChanged } from '../emitters/playlistEmitter.js'

export function registerPlaylistHandlers(io, socket) {
    //Join jam room (key is playlistID)

    const onJoin = (playlistId) => {
        console.log("JOINING ROOM JAM: " + playlistId)
        socket.join(playlistId)
    }

    const onTrackChanged = (playlistId, trackId) => {
        console.log("TRACK CHANGED SERVER")
        emitTrackChanged(socket, playlistId, trackId);
    }

    const onProgressChanged = (playlistId, timestampMs) => {
        console.log("PROGRESS CHANGED SERVER", playlistId, timestampMs);
        emitProgressChanged(socket, playlistId, timestampMs);
    }

    const onTogglePlay = (playlistId, track, isPlaying) => {
        console.log("TOGGLE", playlistId, track, isPlaying)
        emitTogglePlay(socket, playlistId, track, isPlaying)
    }

    const onPlaylistUpdate = (playlistId) => {
        console.log("PLAYLIST UPDATE " + playlistId)
        emitPlaylistUpdated(socket, playlistId)
    }

    socket.on(EVENTS.PLAYLIST_JOIN, onJoin)
    socket.on(EVENTS.PLAYLIST_UPDATED, onPlaylistUpdate)
    socket.on(EVENTS.TRACK_CHANGED, onTrackChanged)
    socket.on(EVENTS.PROGRESS_CHANGED, onProgressChanged)
    socket.on(EVENTS.TOGGLE_PLAY, onTogglePlay)
}