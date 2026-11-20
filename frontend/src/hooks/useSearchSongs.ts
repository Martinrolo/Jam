import { useQuery  } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { API } from "../misc/constants";
import type { Track } from "../misc/types";
import { useAccessToken } from "../contexts/AuthContext";

async function searchTracks(
    accessToken: string,
    searchText: string,
    signal: AbortSignal
): Promise<Track[]> {

    const res = await fetch(`${API}/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken, searchText }),
        signal
    });


    if(!res.ok) throw new Error(`Search track failed: ${res.status}`)
    return res.json();
}

export function useSearchSongs()
{
    const [searchText, setSearchText] = useState("");
    const [debouncedText, setDebouncedText] = useState("");
    const accessToken = useAccessToken();

    useEffect(() => {
        const id = setTimeout(() => setDebouncedText(searchText), 300);
        return () => clearTimeout(id);
    }, [searchText])

    const { data, isLoading, error } = useQuery({
        queryKey: ["search", debouncedText],
        queryFn: ({ signal }) => searchTracks(accessToken, debouncedText, signal),
        enabled: !!debouncedText,
        staleTime: 60_000,
    });

    return {    
        searchText,
        setSearchText, 
        searchResults: data ?? [],
        isLoading,
        error
    }
}
