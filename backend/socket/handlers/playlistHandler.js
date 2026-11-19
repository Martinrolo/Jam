import { EVENTS } from '../events.js'

export function registerPlaylistHandlers(io, socket) {
    //Join jam room (key is playlistID)
    const onJoin = (playlistId) => {
        console.log("JOINING ROOM JAM: " + playlistId)
        socket.join(playlistId)
    }

    const onTrackChanged = (trackId) => {
        console.log("TRACK CHANGED SERVER")
        //TODO: Emit event to tell ALL PLAYERS to change track
        //keep ID of who triggered that event (to avoid duplicated events)
        //Keep a "jam host" and only get player events from the host? would be a variable
        //set when clicking "create jam"
        //Prevent change of song, only change song when server emits back?
        //Make jam joiner only play one song? no track change?
    }

    const onProgressChanged = (timestampMs) => {
        console.log("PROGRESS CHANGED SERVER")
        
    }

    const onTogglePlay = (isPlaying) => {
        console.log("PLAY CHANGED SERVER")
        
    }

    socket.on(EVENTS.PLAYLIST_JOIN, onJoin)
    socket.on(EVENTS.TRACK_CHANGED, onTrackChanged)
    socket.on(EVENTS.PROGRESS_CHANGED, onProgressChanged)
    socket.on(EVENTS.TOGGLE_PLAY, onTogglePlay)

}