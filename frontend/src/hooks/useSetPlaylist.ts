import { useCallback, useEffect, useState } from "react";
import type { Track } from "../misc/types";
import { API } from "../misc/constants";

export function useSetPlaylistSongs(accessToken : string)
{
    const [songs, setSongs] = useState<Track[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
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
    }, [accessToken]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    return { songs, setSongs, loading, error, refresh };
}