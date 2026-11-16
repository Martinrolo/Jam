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
            const res = await fetch(`${API}/getPlaylistSongs`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accessToken }),
            });

            if (!res.ok) throw new Error("Server error");
            setSongs(await res.json());

        } catch {
            setError("Something went wrong.");
        } finally {
            setLoading(false); // always stop loading, even on error
        }
    }, [accessToken]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    return { songs, setSongs, loading, error, refresh };
}