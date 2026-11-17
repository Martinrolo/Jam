import { useJamContext } from "../contexts/JamContext";
import { API } from "../misc/constants";
import type { Track } from "../misc/types";

export async function clearPlaylist(accessToken: string, playlistId: string | null, tracks: Track[]) {

    //set the URI's in a list  (max 100)
    const chunk = tracks.slice(0, 100);
    const items = chunk.map((track) => ({uri: track.uri}));
    
    try {
        const res = await fetch(`${API}/clearPlaylist`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
                accessToken,
                playlistId,
                items: items
            }),
        });

        if (!res.ok) throw new Error("Server error");
        const data = await res.json()
        console.log(data)
    } catch {
    }
}