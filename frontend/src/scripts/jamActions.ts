import { useMemo } from "react";
import { useJamContext } from "../contexts/JamContext";
import { socket } from "../socket";

export function useJamActions() {
    const { playlistId } = useJamContext();
    
    
    
    
    //TODO: Socket logic
    // const socket = useSocket(); 

    //TODO: Only call those IF USER IS THE HOST

    return useMemo(() => ({
        onTrackChange: async (trackId: string) => { 
            console.log("TRACK CHANGED CLIENT")
            socket.emit("trackChanged", trackId)
        },
        onProgressChanged: async (timestampMs: number) => { 
            console.log("PROGRES CHANGED")  
            socket.emit("progressChanged", timestampMs)
        },
        onTogglePlay: async (isPlaying: boolean) => { 
            console.log("PLAY BUTTON PRESSED" )
            socket.emit("togglePlay", isPlaying)
        },
    }), [playlistId]);
    // }), [playlistId, socket]);
}