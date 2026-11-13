import React, { useState, useEffect } from 'react';
import Song from './Song';
import './Song.css'

const API = '/api'

interface Track {
    id: string;
    name: string;
    artists: { name: string }[];
    album: { name: string };
}

// function WebPlayback(props) {
function WebPlayback(props: { token : string }) {
    const [playlistSong, setPlaylistSong] = useState<Track[]>([]);
    const [error, setError] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        async function getPlaylistSongs()
        {
            const res = await fetch(`${API}/getPlaylistSongs`);
            if (!res.ok)
            {
                setError("server error");
                return;
            }

        
            const data: Track[] = await res.json();
            console.log("PLAYLIST RECEIVED:")
            console.log(data)          

            setPlaylistSong(data);
            setLoading(false);
        }
        
        getPlaylistSongs().catch(console.error);

    }, []);

    if (loading) return <p>Loading...</p>;
    if (error) return <p>Something went wrong: {error}</p>;

    return (
        <>
            <ul>
                {playlistSong.map((track) => (
                    <Song key={track.id} track={track} />
                ))}
            </ul>



            {/* <button
                className="btn-spotify"
                onClick={() => addToQueue().catch(console.error)}
            >
                Add to queue
            </button> */}
        </>
    );
}

export default WebPlayback