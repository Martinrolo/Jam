import type { Track } from './misc/types';
import { API } from './misc/constants';
import { useAccessToken } from './contexts/AuthContext';

interface SongProps {
    track: Track;
    index: number;
    isDragged: boolean;
    onDragStart: (index: number) => void;
    onDragEnter: (index: number) => void;
    onDragEnd: () => void;
}

function Song({ track, index, isDragged, onDragStart, onDragEnter, onDragEnd }: SongProps) {
    const accessToken = useAccessToken();
    
    const removeSong = async (trackId: string) => {
        console.log("REMOVE SONG " + trackId)

        try {
            const res = await fetch(`${API}/deleteSong`, {
                method: "DELETE",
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
            <div
                className={`song-card ${isDragged ? "dragging" : ""}`}
                draggable
                onDragStart={() => onDragStart(index)}
                onDragEnter={() => onDragEnter(index)}
                onDragOver={(e) => e.preventDefault()} // required to allow dropping
                onDragEnd={onDragEnd}
            >
                <div className="song-info">
                    <div className='song-img-text'>
                        <img className="song-image" src={track.album.images[2].url}/>
                        <div className="song-text">
                            <h3 className="song-name">{track.name}</h3>
                            <p className="song-artist">{track.artists.map((a) => a.name).join(", ")}</p>
                        </div>
                    </div>


                    <div className="song-actions">
                        <button onClick={() => removeSong(track.id)} type="button" className="btn btn-remove">-</button>
                    </div>
                </div>

            </div>
        </>
    );
}

export default Song;