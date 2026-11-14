import { Router } from 'express'
import SpotifyWebApi from 'spotify-web-api-node';

let searchRouter = Router()
    .post("/search", async (req, res) => {
        const accessToken = req.body.accessToken;
        const searchText = req.body.searchText;

        const spotifyApi = new SpotifyWebApi({
            clientId: process.env.CLIENT_ID,
        })
        spotifyApi.setAccessToken(accessToken);

        try {
            const data = await spotifyApi.searchTracks(searchText);
            res.json(data.body.tracks.items);
        } catch (err) {
            console.error(err);
            res.sendStatus(err.statusCode ?? 400);
        }
});

export { searchRouter };