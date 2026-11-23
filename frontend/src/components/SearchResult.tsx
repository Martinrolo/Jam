import { useAddSong } from '../hooks/usePlaylistContents';
import type { Track } from '../misc/types';

interface SearchResultProps {
    track: Track,
}

function SearchResult({ track }: SearchResultProps) {
    const { mutate: addSong, isPending } = useAddSong();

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
                        <button onClick={() => addSong(track.id)} 
                        type="button" 
                        className="btn btn-song"
                        disabled={isPending}
                        >
                            +</button>
                    </div>
                </div>

            </div>
        </>
    );
}

export default SearchResult;