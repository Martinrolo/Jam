import type { Track } from './misc/types';

interface SongProps {
    track: Track;
    index: number;
    isDragged: boolean;
    onDragStart: (index: number) => void;
    onDragEnter: (index: number) => void;
    onDragEnd: () => void;
}

function Song({ track, index, isDragged, onDragStart, onDragEnter, onDragEnd }: SongProps) {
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
                    <h3 className="song-name">{track.name}</h3>
                    <p className="song-artist">{track.artists.map((a) => a.name).join(", ")}</p>
                </div>

                <div className="song-actions">
                    <button type="button" className="btn btn-primary">Button1</button>
                    <button type="button" className="btn btn-secondary">Button2</button>
                </div>
            </div>
        </>
    );
}

export default Song;