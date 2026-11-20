import type { Track } from '../misc/types';
import { API } from '../misc/constants';
import { useAccessToken } from '../contexts/AuthContext';
import { useJamContext } from '../contexts/JamContext';
import { useSetPlaylistSongs } from '../hooks/useSetPlaylist';

interface SearchResultProps {
    track: Track,
    refreshAndNotify: () => void | Promise<void>;
}

function SearchResult({ track, refreshAndNotify }: SearchResultProps) {

    //TODO: Move all calling logic to custom hook
    const accessToken = useAccessToken();
    const { playlistId } = useJamContext();

    const addSong = async (trackId: string) => {
        console.log("ADD SONG " + trackId)

        try {
            const res = await fetch(`${API}/addSong`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    accessToken,
                    playlistId,
                    trackId,
                }),
            });
            res.json();
            await refreshAndNotify();
    
        } catch (err) {
            throw new Error("Reordering playlist error");
        }
    }

    return (
        <>
            <div className='song-card'>
                <div className="song-info">
                    <div className='song-img-text'>
                        <img className="song-image" src={track.album.images[2].url}/>
                        <div className="song-text">
                            <h3 className="song-name">{track.name}</h3>
                            <p className="song-artist">{track.artists.map((a) => a.name).join(", ")}</p>
                        </div>
                    </div>


                    <div className="song-actions">
                        <button onClick={() => addSong(track.id)} type="button" className="btn btn-song">+</button>
                    </div>
                </div>

            </div>
        </>
    );
}

export default SearchResult;