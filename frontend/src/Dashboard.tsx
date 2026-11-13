import { useEffect } from "react"
import useAuth from "./Auth"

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

    if (error) return <p>Login failed: {error}</p>;
    if (!accessToken) return <p>Logging in...</p>;
    console.log("ACCESSTOKEN: " + accessToken)

    return (
        <>
            <h2>Welcome to dashboard</h2>
            <button
                className="btn-spotify"
                onClick={() => getPlaylistSongs(accessToken).catch(console.error)}
            >
                Get playlist
            </button>
        </>
    )
};