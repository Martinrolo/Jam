import { useEffect } from "react";

const API = '/api'

function Dashboard() {
    useEffect(() => {
        getSong();
    });

    return (
        <>
            <iframe id="frame" title="Spotify player" height="80" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" src="https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M"></iframe>
        </>
    )
}

async function getSong()
{
    const res = await fetch(`${API}/getQueue`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    //Get spotify auth URL, which then redirects again to this page
    const data = await res.json()
    console.log("SONG DATA: ")
    console.log(data)
}

export default Dashboard