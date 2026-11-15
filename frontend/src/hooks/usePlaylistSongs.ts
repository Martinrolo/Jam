import { useEffect, useState } from "react";
import type { Track } from "../misc/types";
import { API } from "../misc/constants";

export function usePlayListSongs(accessToken : string)
{
    const [songs, setSongs] = useState<Track[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    //Only gets called when access token changes
    useEffect( () => {
        if(!accessToken) return;
        
        async function getSongs()
        {
            try {
                const res = await fetch(`${API}/getPlaylistSongs`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ accessToken }),
                });

                if (!res.ok) setError("Server error");
                setSongs(await res.json());
                setLoading(false);
            } catch (err) {
                setError("Something went wrong.");
            }
        }

        getSongs();
        return;
    }, [accessToken]);

    return { songs, setSongs, loading, error };
}