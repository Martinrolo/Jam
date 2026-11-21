
import { usePlaylistSongs } from "../hooks/useSetPlaylist";
import { useState } from "react";
import Search from "./Search";
import Player from "./Player";
import Playlist from "./Playlist";
import { useJamContext } from "../contexts/JamContext";

export default function JamContainer()
{
    const { playlistId } = useJamContext();
    
    //Playlist states (hook to get songs)
    const { songs, loading, error } = usePlaylistSongs(playlistId);
    const [currentTrackId, setCurrentTrackId] = useState<string>("");

    if(playlistId === "") 
        return <></>
        
    return(
        <>
            <div className="dashboard-container">
                <aside className="search-area">
                    <Search/>
                </aside>

                <main className="playlist-area">
                    <Playlist
                        songs={songs}
                        loading={loading}
                        error={error}
                        currentTrackId={currentTrackId}
                    />
                </main>

                <footer className="player-area">
                    <Player trackChanged={setCurrentTrackId}/>
                </footer>
            </div>
        </>
    )
}