import { useQuery } from "@tanstack/react-query";
import type { Track } from "../misc/types";
import { API } from "../misc/constants";
import { useAccessToken } from "../contexts/AuthContext";

export const playlistKey = (playlistId: string) =>
    ["playlist", playlistId] as const;

export function usePlaylistSongs(playlistId: string)
{
    const accessToken = useAccessToken();
    const EMPTY: Track[] = [];

    const { data, isLoading, error, refetch } = useQuery({
        queryKey: playlistKey(playlistId),
        enabled: !!playlistId,
        queryFn: async(): Promise<Track[]> => {
            const res = await fetch(`${API}/getPlaylistSongs`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accessToken, playlistId }),
            });

            if (!res.ok) throw new Error("Server error");
            return res.json();
        }
    })

    return {
        songs: data ?? EMPTY,
        loading: isLoading,
        error: error ? "Something went wrong." : null,
        refetch,
    };
}