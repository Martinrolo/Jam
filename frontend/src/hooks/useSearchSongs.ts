import { useEffect, useState } from "react";
import { API } from "../misc/constants";
import type { Track } from "../misc/types";

export function useSearchSongs(accessToken : string)
{
    const [searchText, setSearchText] = useState("");
    const [searchResults, setSearchResults] = useState<Track[]>([]);

    useEffect(() => {
        if(!searchText) 
        {
            setSearchResults([]);
            return;
        }

        let ignoreResult = false;

        async function searchTracks(searchText: string)
        {
            try {
                const res = await fetch(`${API}/search`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ accessToken, searchText }),
                });

                if (!res.ok) console.log("Error");

                if(!ignoreResult) setSearchResults(await res.json());
                console.log(searchResults)

            } catch (err) {
                console.log("Error")
            }
        }

        searchTracks(searchText);
        return () => {
            ignoreResult = true;
        };
    }, [searchText]);

    return { searchText, setSearchText, searchResults };
}