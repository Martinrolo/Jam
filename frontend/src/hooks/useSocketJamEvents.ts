import { useMemo } from "react";
import { useJamContext } from "../contexts/JamContext.tsx";
import { getSocket } from "../socket/socket.ts";

export function useSocketJamEvents() {
    const { playlistId } = useJamContext();
    const socket = getSocket();

    return useMemo(() => ({
        onTrackChange: async (trackId: string) => { 
            console.log("TRACK CHANGED")
            socket.emit("trackChanged", playlistId, trackId)
        },
        onProgressChanged: async (timestampMs: number) => { 
            console.log("PROGRES CHANGED")  
            socket.emit("progressChanged", playlistId, timestampMs)
        },
        onTogglePlay: async (track: string, isPlaying: boolean) => { 

            console.log("PLAY BUTTON PRESSED" )
            socket.emit("togglePlay", playlistId, track, isPlaying)
        },
        notifyPlaylistUpdated: () => {
            console.log("PLAYLIST UPDATED")
            socket.emit("playlistUpdated", playlistId);
        },
    }), [playlistId]);
}