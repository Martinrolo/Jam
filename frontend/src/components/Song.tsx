import { GripVertical } from 'react-bootstrap-icons';
import type { Track } from '../misc/types';
import { useRef } from 'react';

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
    const touchDragging = useRef(false);

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.pointerType === "mouse") return; 
        touchDragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        onDragStart(index);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!touchDragging.current) return;
        const el = document.elementFromPoint(e.clientX, e.clientY);
        const row = el?.closest<HTMLElement>("[data-song-index]");
        if (row) onDragEnter(Number(row.dataset.songIndex));
    };

    const endTouchDrag = () => {
        if (!touchDragging.current) return;
        touchDragging.current = false;
        onDragEnd();
    };
    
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
                        <div
                            className="drag-handle"
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={endTouchDrag}
                            onPointerCancel={endTouchDrag}
                            aria-label="Drag to reorder"
                        >
                            <GripVertical size={20} />
                        </div>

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