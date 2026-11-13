const cors = require("cors");
const crypto = require("crypto");
const express = require("express");
const querystring = require("querystring");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const PORT = process.env.PORT || 8888;
const clientId = process.env.CLIENT_ID;
const clientSecret = process.env.CLIENT_SECRET;
const redirect_uri = process.env.redirect_uri;
let accessToken;

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());


app.get('/getToken', (req, res) => {
  res.json(
     {
        access_token: accessToken
     })
})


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


app.post("/getAccessToken", async (req, res) => {
    const { code } = req.body;

    if (!code) return res.status(400).json({ error: "Missing code" });

    try
    {
        const response = await fetch("https://accounts.spotify.com/api/token", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                Authorization:
                "Basic " +
                Buffer.from(`${clientId}:${clientSecret}`).toString("base64"),
            },
            body: new URLSearchParams({
                code,
                redirect_uri,
                grant_type: "authorization_code",
            }),
        });

        const data = await response.json();
        accessToken = data.access_token;

        if(!response.ok) return res.status(response.status).json(data);

        res.json(data);
    } 
    catch (err)
    {
        res.status(500).json({ error: "Token exchange failed"});
    }
});


app.get("/getProfile", async (req, res) => {
    const response = await fetch('https://api.spotify.com/v1/me', {
        headers: {
            Authorization: 'Bearer ' + accessToken
        }
    });

    const data = await response.json();
    res.json(data);
});

app.get("/getDevices", async (req, res) => {
    const response = await fetch('https://api.spotify.com/v1/me/player/devices', {
        headers: {
            Authorization: 'Bearer ' + accessToken
        }
    });

    const data = await response.json();
    res.json(data);
});


app.get("/getQueue", async (req, res) => {
    const response = await fetch('https://api.spotify.com/v1/me/player/queue', {
        headers: {
            Authorization: 'Bearer ' + accessToken
        }
    });

    const data = await response.json();

    console.log(data)

    res.json(data);
});


app.get("/getPlaylistSongs", async (req, res) => {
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
