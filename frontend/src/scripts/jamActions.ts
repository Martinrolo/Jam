import { useMemo } from "react";
import { useJamContext } from "../contexts/JamContext";
import { getSocket } from "../socket/socket.ts";
import { User } from "../misc/types.ts";

export function useJamActions() {
    const { playlistId, userType } = useJamContext();
    const socket = getSocket();

    return useMemo(() => ({
        onTrackChange: async (trackId: string) => { 
            if(userType === User.Host)
            {
                console.log("TRACK CHANGED")
                socket.emit("trackChanged", trackId)
            }

            else
            {
                console.log("GUEST TRACK CHANGED")
            }
        },
        onProgressChanged: async (timestampMs: number) => { 
            console.log("PROGRES CHANGED")  
            socket.emit("progressChanged", playlistId, timestampMs)
        },
        onTogglePlay: async (track: string, isPlaying: boolean) => { 

            console.log("PLAY BUTTON PRESSED" )
            socket.emit("togglePlay", playlistId, track, isPlaying)
        },
    }), [playlistId]);
}