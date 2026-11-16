
import { useSetPlaylistSongs } from "./hooks/useSetPlaylist";
import { useAccessToken } from "./contexts/AuthContext";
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
            <div className="dashboard-container">
                <Search refresh={refresh} />

                <Player trackUri="spotify:track:4uLU6hMCjMI75M1A2tKUQC" />

                <Playlist 
                    songs={songs} 
                    setSongs={setSongs} 
                    loading={loading}
                    error={error} 
                    refresh={refresh}
                />
            </div>
        </>
    )
}