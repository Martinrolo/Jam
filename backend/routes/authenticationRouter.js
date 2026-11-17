import { Router } from 'express'
import crypto from 'crypto'
import SpotifyWebApi from 'spotify-web-api-node';

let authenticationRouter = Router()
    .get("/requestAuthorization", (req, res) => {
        const state = crypto.randomBytes(8).toString('hex');

        const params = new URLSearchParams({
            response_type: 'code',
            client_id: process.env.CLIENT_ID,
            scope: 'user-top-read streaming playlist-modify-public playlist-modify-private playlist-read-private user-read-private user-read-email user-library-modify user-read-currently-playing user-library-read user-read-playback-state user-modify-playback-state',
            redirect_uri: encodeURI(process.env.REDIRECT_URI), 
            state: state
        });

        res.json({ 
            url: `https://accounts.spotify.com/authorize?${params}`, 
            state: state 
        });
    })
    .post("/login", (req, res) => {
        const code = req.body.code
        const spotifyApi = new SpotifyWebApi({
            redirectUri: process.env.REDIRECT_URI,
            clientId: process.env.CLIENT_ID,
            clientSecret: process.env.CLIENT_SECRET,
        })

        spotifyApi
            .authorizationCodeGrant(code)
                .then(data => {
                res.json({
                    accessToken: data.body.access_token,
                    refreshToken: data.body.refresh_token,
                    expiresIn: data.body.expires_in,
                })
                })
                .catch(err => {
                    console.error("Token exchange failed:", err.statusCode, err.body);
                    res.status(400).json({ error: err.body?.error_description || "token exchange failed" });
                })
    })

    .post("/refresh", (req, res) => {
        const refreshToken = req.body.refreshToken
        const spotifyApi = new SpotifyWebApi({
            redirectUri: process.env.REDIRECT_URI,
            clientId: process.env.CLIENT_ID,
            clientSecret: process.env.CLIENT_SECRET,
            refreshToken,
        })

        spotifyApi
            .refreshAccessToken()
            .then(data => {
            res.json({
                accessToken: data.body.access_token,
                expiresIn: data.body.expires_in,
            })
            })
            .catch(err => {
                console.log(err)
                res.sendStatus(400)
            })
});

export { authenticationRouter }
