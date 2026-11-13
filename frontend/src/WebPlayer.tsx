import React, { useState, useEffect } from 'react';

const API = '/api'

// function WebPlayback(props) {
function WebPlayback(props: { token : string }) {
    const [currentSong, setCurrentSong] = useState<string>("https://open.spotify.com/embed/track/6OaVWaGfhXn70ZJfdVcabn");

    useEffect(() => {
        // async function getQueue()
        // {
        //     const res = await fetch(`${API}/getQueue`);
        //     if (!res.ok) throw new Error(`HTTP ${res.status}`);
        //     const data = await res.json();

        //     console.log("DATA RECEIVED:")
        //     console.log(data)
        //     if(data.currently_playing)
        //     {
        //         let currentSongURL = data.currently_playing.external_urls["spotify"];
        //         currentSongURL = currentSongURL.split('/track')

        //         currentSongURL = currentSongURL[0] + '/embed/track' + currentSongURL[1]
        //         console.log("CURRENTLY:")
        //         console.log(currentSongURL)
        //         // setCurrentSong(data.currently_playing)
        //     }
            
        // }
        
        // getQueue().catch(console.error);

             
        // addToQueue().catch(console.error);


    }, []);

    return (
        <>
            <div className="container">
                <div className="main-wrapper">
                    <iframe id="frame" title="Spotify player" height="80" 
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" 
                    src={currentSong}>
                    </iframe>
                </div>
            </div>



                <button
                    className="btn-spotify"
                    onClick={() => addToQueue().catch(console.error)}
                >
                    Add to queue
                </button>
        </>
    );
}

    async function addToQueue() {
            const res = await fetch(`${API}/addToQueue`, {
                method: "POST"
            });
            if (!res.ok) {
                const body = await res.text();
                throw new Error(`HTTP ${res.status}: ${body}`);
            }
            console.log("Added to queue, status:", res.status);
    }

export default WebPlayback