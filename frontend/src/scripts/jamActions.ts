import { useMemo } from "react";
import { useJamContext } from "../contexts/JamContext";

export function useJamActions() {
    const { playlistId } = useJamContext();
    
    
    
    
    //TODO: Socket logic
    // const socket = useSocket(); 

    return useMemo(() => ({
        onTrackChange: async (id: string) => { 
            console.log("TRACK CHANGED")
            /* socket.emit(...) */ 
        },
        onProgress: async (ms: number) => { 
            console.log("PROGRES CHANGED")  
        },
        onTogglePlay: async (isPlaying: boolean) => { 
            console.log("PLAY BUTTON PRESSED" )
        },
    }), [playlistId]);
    // }), [playlistId, socket]);
}