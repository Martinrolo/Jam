
import { useAccessToken } from "../contexts/AuthContext";
import { useSetPlaylistSongs } from "../hooks/useSetPlaylist";
import { useState } from "react";
import Search from "./Search";
import Player from "./Player";
import Playlist from "./Playlist";
import { useJamContext } from "../contexts/JamContext";

export default function JamContainer()
{
    const accessToken = useAccessToken();
    const { playlistId } = useJamContext();
    
    //Playlist states (hook to get songs)
    const { songs, setSongs, loading, error, refresh, refreshAndNotify } = useSetPlaylistSongs(accessToken, playlistId);
    const [currentTrackId, setCurrentTrackId] = useState<string>("");

    if(playlistId === null) 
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
                    <Search refreshAndNotify={refreshAndNotify} />
                </aside>

                <footer className="player-area">
                    <Player
                        trackChanged={setCurrentTrackId}
                        refresh={refresh}/>
                </footer>
            </div>
        </>
    )
}