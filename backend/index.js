const cors = require("cors");
const crypto = require("crypto");
const express = require("express");
const querystring = require("querystring");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const PORT = process.env.PORT || 8888;
const clientId = process.env.CLIENT_ID;
const clientSecret = process.env.CLIENT_SECRET;
const redirect_uri = `http://127.0.0.1:5173`;
let accessToken;

const app = express();
app.use(cors({ origin: "http://127.0.0.1:5173" }));
app.use(express.json());

app.get("/requestAuthorization", (req, res) => {
    const state = crypto.randomBytes(8).toString('hex');

    const params = new URLSearchParams({
        response_type: 'code',
        client_id: clientId,
        scope: 'user-read-private user-read-email',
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
    console.log("GETTING PROFILE: ");
    console.log(accessToken)

    const response = await fetch('https://api.spotify.com/v1/me', {
        headers: {
            Authorization: 'Bearer ' + accessToken
        }
    });

    const data = await response.json();
    res.json(data);
});

app.listen(PORT, () => {
    console.log(`Server listening on ${PORT}`);
});
