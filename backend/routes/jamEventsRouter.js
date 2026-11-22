import { Router } from 'express'

let jamEventsRouter = Router()
    .put("/trackChange", async (req, res) => {
        const accessToken = req.body.accessToken;
        const trackId = req.body.trackId;

        const response  = await fetch(
            `https://api.spotify.com/v1/me/player/play`,
            {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ uris: [`spotify:track:${trackId}`] }),
            }
        );

        if (!response.ok) {
            return res.status(response.status).json({ error: "Spotify play request failed" });
        }

        res.sendStatus(204);
    })
    .post("/progressChange", async (req, res) => {
        const accessToken = req.body.accessToken;
        const timestampMs = req.body.timestampMs;

        const response = await fetch(
            `https://api.spotify.com/v1/me/player/seek?position_ms=${Math.round(timestampMs)}`,
            {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    "Content-Type": "application/json",
                },
            }
        );

        if (!response.ok) {
            return res.status(response.status).json({ error: "Spotify play request failed" });
        }

        console.log("RESPONSE:")
        console.log(response)

        res.json(await response.json());
    })

export { jamEventsRouter };