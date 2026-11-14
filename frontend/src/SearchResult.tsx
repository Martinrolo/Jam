import type { Track } from './misc/types';

interface SearchResultProps {
    track: Track;
}

function SearchResult({ track }: SearchResultProps) {
    return (
        <>
            <div className='song-card'>
                <div className="song-info">
                    <img className="song-image" src={track.album.images[2].url}/>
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

export default SearchResult;