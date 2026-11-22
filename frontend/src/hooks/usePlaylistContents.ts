import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccessToken } from "../contexts/AuthContext";
import { useJamContext } from "../contexts/JamContext";
import { playlistKey } from "./useSetPlaylist";
import { socketEvents } from "../socket/useSocketJamEvents";
import { API } from "../misc/constants";
import type { Track } from "../misc/types";

function useRefreshPlaylist() {
    const { playlistId } = useJamContext();
    const { notifyPlaylistUpdated } = socketEvents();
    const queryClient = useQueryClient();

    return async () => {
        await queryClient.invalidateQueries({ queryKey: playlistKey(playlistId) });
        notifyPlaylistUpdated();
    };
}

export function useAddSong() {
    const accessToken = useAccessToken();
    const { playlistId } = useJamContext();
    const refreshPlaylist = useRefreshPlaylist();

    return useMutation({
        mutationFn: async (trackId: string) => {
            const res = await fetch(`${API}/addSong`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accessToken, playlistId, trackId }),
            });
            if (!res.ok) throw new Error("Failed to add song");
        },
        onSuccess: refreshPlaylist,
    });
}

export function useRemoveSong() {
    const accessToken = useAccessToken();
    const { playlistId } = useJamContext();
    const refreshPlaylist = useRefreshPlaylist();

    return useMutation({
        mutationFn: async (trackId: string) => {
            const res = await fetch(`${API}/deleteSong`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accessToken, playlistId, trackId }),
            });
            if (!res.ok) throw new Error("Failed to remove song");
        },
        onSuccess: refreshPlaylist,
    });
}

export function useClearPlaylist() {
    const accessToken = useAccessToken();
    const { playlistId } = useJamContext();
    const refreshPlaylist = useRefreshPlaylist();

    return useMutation({
        mutationFn: async (items: Track[]) => {
            const res = await fetch(`${API}/clearPlaylist`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accessToken, playlistId, items }),
            });
            if (!res.ok) throw new Error("Failed to clear playlist");
        },
        onSuccess: refreshPlaylist,
    });
}

export function useReorderPlaylist() {
    const accessToken = useAccessToken();
    const { playlistId } = useJamContext();
    const refreshPlaylist = useRefreshPlaylist();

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
                body: JSON.stringify({ accessToken, playlistId, rangeStart, insertBefore }),
            });
            if (!res.ok) throw new Error("Failed to reorder playlist");
        },
        onSuccess: refreshPlaylist,
    });
}