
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
    const { songs, loading, error, refetch } = usePlaylistSongs(playlistId);
    const [currentTrackId, setCurrentTrackId] = useState<string>("");

    if(playlistId === "") 
        return <></>
        
    return(
        <>
            <div className="dashboard-container">
                <main className="playlist-area">
                    <Playlist
                        songs={songs}
                        loading={loading}
                        error={error}
                        currentTrackId={currentTrackId}
                    />
                </main>

                <aside className="search-area">
                    <Search/>
                </aside>

                <footer className="player-area">
                    <Player trackChanged={setCurrentTrackId}/>
                </footer>
            </div>
        </>
    )
}