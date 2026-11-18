import { Router } from 'express'
import SpotifyWebApi from 'spotify-web-api-node';

let playerRouter = Router()
    .put("/playSong", async (req, res) => {
        console.log("PLAY")
        const accessToken = req.body.accessToken;
        const trackId = req.body.trackId;

        const spotifyApi = new SpotifyWebApi({
            clientId: process.env.CLIENT_ID,
        })
        spotifyApi.setAccessToken(accessToken);

        try {
            const data = await spotifyApi.play({context_uri:`spotify:track:${trackId}`});
            res.json(data);
        } catch (err) {
            console.error(err);
            res.sendStatus(err.statusCode ?? 400);
        }
});

export { playerRouter };