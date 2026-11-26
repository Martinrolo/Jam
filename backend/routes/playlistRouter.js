import { randomUUID } from "crypto";
import { Router } from 'express'
import SpotifyWebApi from 'spotify-web-api-node';

const BOOT_ID = randomUUID(); 
const profileImages = new Map();

let playlistRouter = Router()
    .get("/bootId", (req, res) => res.json({ bootId: BOOT_ID }))
    .post("/createPlaylist", async (req, res) => {
        const { accessToken, playlistName } = req.body;

        try {
            const response = await fetch(
                "https://api.spotify.com/v1/me/playlists",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        name: playlistName,
                        public: false,
                        collaborative: true,
                        description: "", 
                    }),
                }
            );

            if (!response.ok) {
                const error = await response.text();
                return res.status(response.status).json({ error });
            }

            const playlist = await response.json();
            res.json({ id: playlist.id, name: playlist.name, bootId: BOOT_ID}); 
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    })
    .delete("/deletePlaylist", async (req, res) => {
        const { accessToken, playlistId } = req.body;

        const uri = encodeURIComponent(`spotify:playlist:${playlistId}`);

        try {
            const response = await fetch(
                `https://api.spotify.com/v1/me/library?uris=${uri}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                }
            );

            if (!response.ok) {
                const error = await response.text();
                return res.status(response.status).json({ error });
            }

            res.sendStatus(200);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    })
    .post("/getProfile", async (req, res) => {
        const accessToken = req.body.accessToken

        const response = await fetch(
            'https://api.spotify.com/v1/me',
            { headers: { Authorization: 'Bearer ' + accessToken } }
        );

        if (!response.ok) {
            return res.status(response.status).json({ error: "Spotify request failed" });
        }

        const data = await response.json();

        //if image is present, keep it in the server memory
        const imageUrl = data.images?.[0]?.url ?? null;
        if (imageUrl) {
            profileImages.set(data.id, imageUrl);
        }

        res.json(data);
    })
    .post("/getPlaylistSongs", async (req, res) => {
        const accessToken = req.body.accessToken;
        const playlistId = req.body.playlistId;

        const response = await fetch(
            `https://api.spotify.com/v1/playlists/${playlistId}/items?limit=50`,
            { headers: { Authorization: 'Bearer ' + accessToken } }
        );

        const data = await response.json();
        if (!response.ok) {
            console.error(response.status, data);
            return res.status(response.status).json(data);
        }

        // newer responses use .item, older ones use .track
        const tracks = data.items.map(i => ({
            ...(i.item ?? i.track),
            profileImage: profileImages.get(i.added_by?.id) ?? null,
        }));

        res.json(tracks);
    })
    .put("/reorderPlaylist", async (req, res) => {
        const accessToken = req.body.accessToken
        const playlistId = req.body.playlistId;
        const rangeStart = req.body.rangeStart
        const insertBefore = req.body.insertBefore

        try {
            const response = await fetch(
                `https://api.spotify.com/v1/playlists/${playlistId}/items`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        range_start: rangeStart,
                        insert_before: insertBefore,
                        range_length: 1,
                    }),
                }
            );

            const body = await response.json().catch(() => ({}));

            if (!response.ok) {
                console.error("Spotify error:", res.status, body);
                return res.status(res.status).json(body);
            }

            res.json(body); 
        } catch (err) {
            console.error(err);
            res.sendStatus(500);
        }
    })
    .post("/addSong", async (req, res) => {
        const accessToken = req.body.accessToken
        const playlistId = req.body.playlistId;
        const trackId = req.body.trackId

        try {
            const response = await fetch(
                `https://api.spotify.com/v1/playlists/${playlistId}/items`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        uris: ["spotify:track:" + trackId]
                    }),
                }
            );

            const body = await response.json().catch(() => ({}));

            if (!response.ok) {
                console.error("Spotify error:", res.status, body);
                return res.status(res.status).json(body);
            }

            res.json(body); 
        } catch (err) {
            console.error(err);
            res.sendStatus(500);
        }
    })
    .delete("/deleteSong", async (req, res) => {
        const accessToken = req.body.accessToken
        const playlistId = req.body.playlistId;
        const trackId = req.body.trackId

        try {
            const response = await fetch(
                `https://api.spotify.com/v1/playlists/${playlistId}/items`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        items: [{uri: "spotify:track:" + trackId}]
                    }),
                }
            );

            const body = await response.json().catch(() => ({}));

            if (!response.ok) {
                console.error("Spotify error:", res.status, body);
                return res.status(res.status).json(body);
            }

            res.json(body); 
        } catch (err) {
            console.error(err);
            res.sendStatus(500);
        }
    })
    .post("/clearPlaylist", async (req, res) => {
        const accessToken = req.body.accessToken
        const playlistId = req.body.playlistId;
        const items = req.body.items
        console.log("CLEARING PLAYLIST");

        try {
            const response = await fetch(
                `https://api.spotify.com/v1/playlists/${playlistId}/items`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        items: items
                    }),
                }
            );

            const body = await response.json().catch(() => ({}));

            if (!response.ok) {
                console.error("Spotify error:", res.status, body);
                return res.status(res.status).json(body);
            }

            res.json(body); 
        } catch (err) {
            console.error(err);
            res.sendStatus(500);
        }
    })
    .get("/playback", async (req, res) => {
        const accessToken = req.headers.authorization?.replace("Bearer ", "");
        if (!accessToken) return res.sendStatus(401);

        try {
            const response = await fetch("https://api.spotify.com/v1/me/player", {
                headers: { Authorization: `Bearer ${accessToken}` },
            });

            if (response.status === 204) return res.sendStatus(204);

            const body = await response.json().catch(() => ({}));

            if (!response.ok) {
                console.error("Spotify error:", response.status, body);
                return res.status(response.status).json(body);
            }

            res.json(body);
        } catch (err) {
            console.error(err);
            res.sendStatus(500);
        }
    })
    .put("/setPlayback", async (req, res) => {
        const accessToken = req.body.accessToken;
        const playbackData = req.body.playbackData;
        const deviceId = req.body.deviceId;
        console.log(playbackData)

        try {
            const response = await fetch(
                `https://api.spotify.com/v1/me/player/play?device_id=${deviceId}`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        uris: [playbackData.item.uri],
                        position_ms: playbackData.progress_ms,

                    }),
                }
            );

            const body = await response.json().catch(() => ({}));

            if (!response.ok) {
                console.error("Spotify error:", response.status, body);
                return res.status(response.status).json(body);
            }

            res.json(body); 
        } catch (err) {
            console.error(err);
            res.sendStatus(500);
        }
    })


export { playlistRouter }
