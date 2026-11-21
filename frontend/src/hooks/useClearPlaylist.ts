import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccessToken } from "../contexts/AuthContext";
import { useJamContext } from "../contexts/JamContext";
import { API } from "../misc/constants";
import type { Track } from "../misc/types";
import { useSocketJamEvents } from "./useSocketJamEvents";
import { playlistKey } from "./useSetPlaylist";

export function useClearPlaylist() {
    const accessToken = useAccessToken();
    const { playlistId } = useJamContext();
    const { notifyPlaylistUpdated } = useSocketJamEvents();
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: async(items: Track[]) => {
            const res = await fetch(`${API}/clearPlaylist`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    accessToken,
                    playlistId,
                    items: items
                }),
            });

            console.log("MUTATION CELAR PALYLIST")
            if (!res.ok) throw new Error("Failed to clear playlist");
        },

        //Refresh playlist when success
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: playlistKey(playlistId) });
            notifyPlaylistUpdated();
        },
    })
}
