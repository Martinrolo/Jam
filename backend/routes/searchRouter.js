import { Router } from 'express'
import SpotifyWebApi from 'spotify-web-api-node';

let searchRouter = Router()
    .post("/search", (req, res) => {
        const accessToken = req.body.accessToken;
        const searchText = req.body.searchText;

        const spotifyApi = new SpotifyWebApi({
            clientId: process.env.CLIENT_ID,
        })
        spotifyApi.setAccessToken(accessToken);

        spotifyApi
            .searchTracks(searchText)
            .then(data => {
                res.json({data})
            })
            .catch(err => {
                console.log(err)
                res.sendStatus(400)
            })
});

export { searchRouter };