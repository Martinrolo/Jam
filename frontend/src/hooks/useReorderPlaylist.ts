import { useMutation, useQueryClient } from "@tanstack/react-query";
import { API } from "../misc/constants";
import { useAccessToken } from "../contexts/AuthContext";
import { useJamContext } from "../contexts/JamContext";
import { useSocketJamEvents } from "../hooks/useSocketJamEvents";
import { playlistKey } from "./useSetPlaylist";

export function useReorderPlaylist() {
    const accessToken = useAccessToken();
    const { playlistId } = useJamContext();
    const { notifyPlaylistUpdated } = useSocketJamEvents();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            rangeStart,
            insertBefore,
        }: {
            rangeStart: number;
            insertBefore: number;
        }) => {
            const res = await fetch(`${API}/reorderPlaylist`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    accessToken,
                    playlistId,
                    rangeStart,
                    insertBefore,
                }),
            });
            if (!res.ok) throw new Error("Failed to reorder playlist");
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: playlistKey(playlistId) });
            notifyPlaylistUpdated();
        },
    });
}