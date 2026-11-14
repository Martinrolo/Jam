import { useEffect, useState } from "react"
import useAuth from "./Auth"
import Player from "./Player"
import type { Track } from "./types";
import Song from "./Song";

const API = '/api';

async function getPlaylistSongs(accessToken: string)
{
    const res = await fetch(`${API}/getPlaylistSongs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    console.log(data)          
}

export default function Dashboard({ code }: { code: string }) {
    //get the accessToken to make requests
    const { accessToken, error } = useAuth(code);
    const [playlistSong, setPlaylistSong] = useState<Track[]>([]);
    const [pError, setError] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {

    }, []);

    
    if (error) return <p>Login failed: {error}</p>;
    if (!accessToken) return <p>Logging in...</p>;
    // else localStorage.setItem("accessToken", accessToken);

    return (
        <>
            <h2>Welcome to dashboard</h2>
            <button
                className="btn-spotify"
                onClick={() => getPlaylistSongs(accessToken).catch(console.error)}
            >
                Get playlist
            </button>

            <div>
                <Player accessToken={accessToken} trackUri={"spotify:track:4uLU6hMCjMI75M1A2tKUQC"} />
            </div>

            <ul>
                {playlistSong.map((track) => (
                    <Song key={track.id} track={track} />
                ))}
            </ul>
        </>
    )
};