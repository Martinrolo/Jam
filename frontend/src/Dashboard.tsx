import { useEffect, useState } from "react"
import useAuth from "./Auth"
import Player from "./Player"
import type { Track } from "./types";
import Song from "./Song";
import './Song.css'

const API = '/api';

export default function Dashboard({ code }: { code: string }) {
    //get the accessToken to make requests
    const { accessToken, error } = useAuth(code);
    const [pError, setError] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(true);
    const [playlistSongs, setPlaylistSongs] = useState<Track[]>([]);
    const [oldDragIndex, setOldDragIndex] = useState<number | null>(null);

    useEffect(() => {
        if(!accessToken) return;
        
        async function getPlaylistSongs()
        {
            const res = await fetch(`${API}/getPlaylistSongs`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accessToken }),
            });
            if (!res.ok) setError("Server error");

            const data: Track[] = await res.json();
            setPlaylistSongs(data);
            setLoading(false);
        }
        
        getPlaylistSongs();
    }, [accessToken]);

    
    if (pError) return <p>Error: {pError}</p>;
    if (!accessToken) return <p>Logging in...</p>;
    if (loading) return <p>Loading...</p>;

    // else localStorage.setItem("accessToken", accessToken);


    //TODO: Store session cookie access token
    //TODO: Move playlist stuff in other component

    const handleDragEnter = (newIndex: number) => {
        if (oldDragIndex === null || oldDragIndex === newIndex) return;

        //Reorder songs
        setPlaylistSongs((prev) => {
            //copy array, get item moved and set it at new index
            const next = [...prev];
            const [moved] = next.splice(oldDragIndex, 1);
            next.splice(newIndex, 0, moved);
            return next;
        });

        setOldDragIndex(newIndex); // the dragged item now lives at its new index
    };

    return (
        <>
            <h2>Welcome to dashboard</h2>

            <div>
                <Player accessToken={accessToken} trackUri={"spotify:track:4uLU6hMCjMI75M1A2tKUQC"} />
            </div>


            <div className="playlist">
                {playlistSongs.map((track, index) => (
                    <Song
                        key={track.id}
                        track={track}
                        index={index}
                        isDragged={oldDragIndex === index}
                        onDragStart={setOldDragIndex}
                        onDragEnter={handleDragEnter}
                        onDragEnd={() => setOldDragIndex(null)}
                    />
                ))}
            </div>
        </>
    )
};