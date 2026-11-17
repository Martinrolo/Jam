import { useCallback, useEffect, useState } from "react";
import type { Track } from "../misc/types";
import { API } from "../misc/constants";

export function useSetPlaylistSongs(accessToken : string, playlist: string | null)
{
    const [songs, setSongs] = useState<Track[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
        if (!playlist) {
            console.log("NO PLAYLIST TO LOAD")
            setLoading(false);
            return;
        }

        console.log("PLAYLIST TO REFRESH:")
        console.log(playlist)

        try {
            setError(null);
            const playlistId = "1H0D43BMxoaxwcYxkRrbQ9"
            // const playlistId = "7sqrvJMTjTuusLMbGLbMcj"

            const res = await fetch(`${API}/getPlaylistSongs`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accessToken, playlistId }),
            });

            if (!res.ok) throw new Error("Server error");

            const tracks: Track[] = await res.json();
            setSongs(tracks);

            console.log(tracks)
        } catch {
            setError("Something went wrong.");
        } finally {
            setLoading(false);
        }
    }, [accessToken, playlist]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    return { songs, setSongs, loading, error, refresh };
}