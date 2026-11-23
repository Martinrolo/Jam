import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccessToken } from "../contexts/AuthContext";
import { playlistKey } from "./useSetPlaylist";
import { API } from "../misc/constants";

export function useCreatePlaylist() {
    const accessToken = useAccessToken();

    return useMutation({
        mutationFn: async (playlistName: string) => {
            const res = await fetch(`${API}/createPlaylist`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accessToken, playlistName }),
            });
            if (!res.ok) throw new Error("Failed to create playlist");
            return res.json();
        },
    });
}

export function useDeletePlaylist() {
    const accessToken = useAccessToken();
    const queryClient = useQueryClient();

    // playlistId is a variable of the mutation, not read from state or context
    return useMutation({
        mutationFn: async (playlistId: string) => {
            const res = await fetch(`${API}/deletePlaylist`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accessToken, playlistId }),
            });
            if (!res.ok) throw new Error("Failed to delete playlist");
        },
        onSuccess: (_data, playlistId) => {
            // the playlist no longer exists, so drop it instead of refetching it
            queryClient.removeQueries({ queryKey: playlistKey(playlistId) });
        },
    });
}