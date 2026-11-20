import { useMutation, useQueryClient } from "@tanstack/react-query";
import { API } from "../misc/constants";
import { useAccessToken } from "../contexts/AuthContext";
import { useJamContext } from "../contexts/JamContext";
import { useSocketJamEvents } from "./useSocketJamEvents";
import { playlistKey } from "./useSetPlaylist";

export function useAddSong() {
    const accessToken = useAccessToken();
    const { playlistId } = useJamContext();
    const { notifyPlaylistUpdated } = useSocketJamEvents();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (trackId: string) => {
            const res = await fetch(`${API}/addSong`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accessToken, playlistId, trackId }),
            });
            if (!res.ok) throw new Error("Failed to add song");
        },
        //when adding a song, invalidate queries to fetch again playlist data
        //and notify the socket
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: playlistKey(playlistId) });
            notifyPlaylistUpdated();
        },
    });
}