import { useCallback, useEffect, useState } from "react";
import type { Track } from "../misc/types";
import { API } from "../misc/constants";
import { getSocket } from "../socket/socket";

export function useSetPlaylistSongs(accessToken : string, playlistId: string | null)
{
    const [songs, setSongs] = useState<Track[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
        if (!playlistId) {
            console.log("NO PLAYLIST TO LOAD")
            setLoading(false);
            return;
        }

        console.log("PLAYLIST TO REFRESH:")
        console.log(playlistId)

        try {
            setError(null);

            const res = await fetch(`${API}/getPlaylistSongs`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accessToken, playlistId }),
            });

            if (!res.ok) throw new Error("Server error");

            const tracks: Track[] = await res.json();
            setSongs(tracks);
        } catch {
            setError("Something went wrong.");
        } finally {
            setLoading(false);
        }
    }, [accessToken, playlistId]);

    const refreshAndNotify = useCallback(async () => {
        await refresh();
        if(playlistId) {
            getSocket().emit("playlistUpdated", playlistId)
        }
    }, [refresh, playlistId])

    useEffect(() => {
        refresh();
    }, [refresh]);

    return { songs, setSongs, loading, error, refresh, refreshAndNotify };
}