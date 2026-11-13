import { Router } from 'express'

let playlistRouter = Router()
    .get("/getProfile", async (req, res) => {
        const response = await fetch('https://api.spotify.com/v1/me', {
            headers: {
                Authorization: 'Bearer ' + serverAccessToken
            }
        });

        const data = await response.json();
        res.json(data);
    })
    .post("/getPlaylistSongs", async (req, res) => {
        const accessToken = req.body.accessToken

        const response = await fetch(
            'https://api.spotify.com/v1/playlists/7sqrvJMTjTuusLMbGLbMcj/items?limit=50',
            { headers: { Authorization: 'Bearer ' + accessToken } }
        );

        const data = await response.json();
        if (!response.ok) {
            console.error(response.status, data);
            return res.status(response.status).json(data);
        }

        //newer responses use .item, older ones use .track
        const tracks = data.items.map(i => i.item ?? i.track);
        res.json(tracks);
});


export { playlistRouter }
