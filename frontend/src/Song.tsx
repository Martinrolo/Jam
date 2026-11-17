import type { Track } from './misc/types';
import { Button } from "react-bootstrap";
import { PlayFill } from "react-bootstrap-icons";
import { API } from "./misc/constants";
import { useAccessToken } from './contexts/AuthContext';

interface SongProps {
    track: Track;
    index: number;
    isDragged: boolean;
    isCurrent: boolean;
    onDragStart: (index: number) => void;
    onDragEnter: (index: number) => void;
    onDragEnd: () => void;
    onRemove: (trackId: string) => void;
}

function Song({ track, index, isDragged, isCurrent, onDragStart, onDragEnter, onDragEnd, onRemove }: SongProps) {
    const accessToken = useAccessToken();
    
    const handlePlay = async (trackId: string) => {
        //TODO: Custom hook for song removal
        console.log("Play SONG " + trackId)

        try {
            const res = await fetch(`${API}/playSong`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    accessToken,
                    trackId,
                }),
            });

            if (!res.ok) throw new Error("Failed to remove song");

        } catch (err) {
            console.log("PLAY SONG ERROR");
        }
    }
    
    return (
        <>
            <div
                className={`song-card ${isDragged ? "dragging" : ""} ${isCurrent ? "playing" : ""}`}
                draggable
                onDragStart={() => onDragStart(index)}
                onDragEnter={() => onDragEnter(index)}
                onDragOver={(e) => e.preventDefault()}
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
                        <button onClick={() => onRemove(track.id)} type="button" className="btn btn-remove">-</button>
                        {track.profileImage ? (
                        <img className="profile-image" src={track.profileImage} alt="" />
                        ) : (
                        <div className="profile-image profile-image--placeholder">?</div>
                        )}
                    </div>
                    
                </div>

            </div>
        </>
    );
}

export default Song;