const API = `http://${window.location.hostname}:8888`

function Dashboard() {

    return (
        <>
        <iframe
        title="Spotify Embed: Recommendation Playlist "
        src={`https://open.spotify.com/embed/album/4PWBTB6NYSKQwfo79I3prg`}
        width="100%"
        height="100%"
        style={{ minHeight: '360px' }}
        frameBorder="0"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        />
        </>
    )
}

export default Dashboard