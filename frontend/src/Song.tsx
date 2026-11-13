import type { TrackInfo } from './types';

function Song({ track }: { track: TrackInfo }) {
    return (
        <div className="song-card">
            {/* <img className="song-img" src={image} alt={`${name} cover`} /> */}
        
            <div className="song-info">
                <h3 className="song-name">{track.name}</h3>
                <p className="song-artist">{track.artists.map((a) => a.name).join(", ")}</p>
            </div>
        
            <div className="song-actions">
                <button type="button" className="btn btn-primary" onClick={onSkip}>
                {"Button1"}
                </button>
                <button type="button" className="btn btn-secondary" onClick={onSkip}>
                {"Button2"}
                </button>
            </div>
        </div>
    );

    function onSkip()
    {

    }
}

export default Song;