
import { useAccessToken } from "./contexts/AuthContext";
import { useSetPlaylistSongs } from "./hooks/useSetPlaylist";
import { useState } from "react";
import Search from "./Search";
import Player from "./Player";
import Playlist from "./Playlist";

interface JamContainerProps {
    playlist: string | null
}

export default function JamContainer({ playlist }: JamContainerProps)
{
    const accessToken = useAccessToken();
    
    //Playlist states (hook to get songs)
    const { songs, setSongs, loading, error, refresh } = useSetPlaylistSongs(accessToken, playlist);
    const [currentTrackId, setCurrentTrackId] = useState<string>("");


    if(playlist === null) 
        return <></>
        

    return(
        <>
            <div className="dashboard-container">
                <main className="playlist-area">
                    <Playlist
                        songs={songs}
                        setSongs={setSongs}
                        loading={loading}
                        error={error}
                        currentTrackId={currentTrackId}
                        refresh={refresh}
                    />
                </main>

                <aside className="search-area">
                    <Search refresh={refresh} />
                </aside>

                <footer className="player-area">
                    <Player trackUri="spotify:track:4uLU6hMCjMI75M1A2tKUQC" onTrackChange={setCurrentTrackId}/>
                </footer>
            </div>
        </>
    )
}