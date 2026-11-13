const cors = require("cors");
const crypto = require("crypto");
const express = require("express");
const SpotifyWebApi = require("spotify-web-api-node")
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const PORT = process.env.PORT || 8888;
const clientId = process.env.CLIENT_ID;
const clientSecret = process.env.CLIENT_SECRET;
const redirect_uri = process.env.REDIRECT_URI;

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

//Request the authorisation, then redirect to the login page
app.get("/requestAuthorization", (req, res) => {
    const state = crypto.randomBytes(8).toString('hex');

    const params = new URLSearchParams({
        response_type: 'code',
        client_id: clientId,
        scope: 'streaming playlist-read-private user-read-private user-read-email user-read-currently-playing user-read-playback-state user-modify-playback-state',
        redirect_uri: encodeURI(redirect_uri), 
        state: state
    });

    res.json({ 
        url: `https://accounts.spotify.com/authorize?${params}`, 
        state: state 
    });
});

app.post("/login", (req, res) => {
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

app.post("/refresh", (req, res) => {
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
})


//TODO: Change to use API instead of making headers myself




// app.get("/getProfile", async (req, res) => {
//     const response = await fetch('https://api.spotify.com/v1/me', {
//         headers: {
//             Authorization: 'Bearer ' + serverAccessToken
//         }
//     });

//     const data = await response.json();
//     res.json(data);
// });


app.post("/getPlaylistSongs", async (req, res) => {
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

    // newer responses use .item, older ones use .track
    const tracks = data.items.map(i => i.item ?? i.track);
    res.json(tracks);
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on ${PORT}`);
});
