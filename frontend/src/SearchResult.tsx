import type { Track } from './misc/types';
import { API } from './misc/constants';
import { useAccessToken } from './contexts/AuthContext';

interface SearchResultProps {
    track: Track;
}

function SearchResult({ track }: SearchResultProps) {
    const accessToken = useAccessToken();
    const addSong = async (trackId: string) => {
        console.log("ADD SONG " + trackId)

        try {
            const res = await fetch(`${API}/addSong`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    accessToken,
                    trackId,
                }),
            });
            res.json();
    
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
                        <button onClick={() => addSong(track.id)} type="button" className="btn btn-primary">+</button>
                    </div>
                </div>

            </div>
        </>
    );
}

export default SearchResult;