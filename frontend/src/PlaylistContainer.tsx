import { Children, useState } from "react"
import Song from "./Song";
import { API } from './misc/constants';


import './Song.css'
import { moveItem } from "./misc/utils";
import { useSetPlaylistSongs } from "./hooks/useSetPlaylist";
import { useAccessToken } from "./contexts/AuthContext";
import { reorderPlaylist } from "./hooks/useReorderPlaylist";
import { clearPlaylist } from "./hooks/useClearPlaylist";
import Search from "./Search";
import Player from "./Player";
import Playlist from "./Playlist";


export default function PlaylistContainer()
{
    const accessToken = useAccessToken();
    
    //Playlist states (hook to get songs)
    const { songs, setSongs, loading, error, refresh } = useSetPlaylistSongs(accessToken);

    return(
        <>
            <div>
                <Search refresh={refresh}/>
            </div>

            <div>
                <Player trackUri={"spotify:track:4uLU6hMCjMI75M1A2tKUQC"} />
            </div>

            <div>
                <Playlist 
                    songs={songs} 
                    setSongs={setSongs} 
                    loading={loading}
                    error={error} 
                    refresh={refresh}/>
            </div>
        </>
    )
}