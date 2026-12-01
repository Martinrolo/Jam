<div align="center">

# 🎧 Jam Player

*A web-based player for Spotify users to listen to music with friends!*

![Node](https://img.shields.io/badge/Node.js-20%2B-2ea44f?style=flat-square)
![Spotify](https://img.shields.io/badge/Spotify-Premium%20required-1db954?style=flat-square)
![Friends](https://img.shields.io/badge/Jam-up%20to%205%20people-7c5cff?style=flat-square)

</div>

---

## ✨ Features

- Secure login to your Spotify account
- Create a playlist for your jam
- Control playback (change tracks, pause, seek forward/backward), all kept in sync with everyone in your jam
- Invite up to 4 friends
- Use it on the web or install it on desktop

## 📋 Requirements

Due to Spotify API limitations, this app has to be deployed by you. Don't worry, it's not very difficult! Make sure you have:

- [Node.js](https://nodejs.org/) version 20 or higher
- A Spotify **Premium** account

## 🚀 Get Started (Locally)

### 1. Clone the repository and install dependencies

```bash
git clone https://github.com/Martinrolo/Jam.git
cd Jam
cd frontend
npm install
cd ../backend
npm install
```

You'll also need [nodemon](https://www.npmjs.com/package/nodemon) to run the backend. If you don't have it yet:

```bash
npm install -g nodemon
```

### 2. Set up your Spotify Dashboard

To use the Spotify API, you need to create an app on their dashboard.

1. Go to the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) and log in.
2. Click **Create App**.
3. Choose an app name and description as you wish.
4. In the **Redirect URIs** box, add:
   ```
   http://127.0.0.1:5173
   ```
5. Under **Which API/SDKs are you planning to use?**, check **Web API** and **Web Playback SDK**.
6. Agree to Spotify's Developer Terms of Service and Design Guidelines, then click **Save**.

Example of what it should look like:

<img width="1068" height="721" alt="Spotify dashboard example" src="https://github.com/user-attachments/assets/cb114f10-746d-4bb7-9231-38c1df1672fe" />

### 3. Set up environment variables

Spotify needs a few credentials before you can use their API.

1. On the [dashboard](https://developer.spotify.com/dashboard), click the app you just created.
2. Open its settings. You'll find your **Client ID** and **Client Secret** there.
3. Open the project folder in your IDE.
4. At the root of the project (next to the `/frontend` and `/backend` folders), create a file named `.env`.
5. Paste this into it, replacing the placeholders with your own values:

```env
CLIENT_ID=paste_your_client_id_here
CLIENT_SECRET=paste_your_client_secret_here
REDIRECT_URI=http://127.0.0.1:5173
```

> ⚠️ Never commit your `.env` file or share your Client Secret.

### 4. Run the backend AND the frontend

The frontend runs on a Vite server and communicates with the Node.js backend, so you need both running at the same time, each in its own terminal.

**Terminal 1: backend**

```bash
cd backend
nodemon index.js
```

**Terminal 2: frontend**

```bash
cd frontend
npm run dev
```

Both are up! Visit the app here: [http://127.0.0.1:5173](http://127.0.0.1:5173)

> 💡 Use `127.0.0.1`, not `localhost`, so it matches the redirect URI you registered with Spotify.

## 🌍 Deploy It to Use It With Friends

Your app works locally, but to use it with friends outside your network, you need to deploy it.

Because of a Spotify API limitation, I can't host it for you. You deploy it yourself and add your friends as users of your app (limit of **5 users total**, including you).

Here's how to do it on [Render](https://dashboard.render.com/).

### 1. Create the web service

1. On the Render dashboard, click **Create new project** and name it as you like.
2. Open the project, then click **Create new service**.
3. Choose **Web Services**.
4. Either fork this project on GitHub and pick it from your list, or use this repository URL:
   ```
   https://github.com/Martinrolo/Jam
   ```
5. Set the **Root Directory** to `./` (if it isn't already).
6. Set the **Build Command** to:
   ```bash
   npm install --prefix frontend && npm run build --prefix frontend && npm install --prefix backend
   ```
   <img width="1267" height="274" alt="Render service setup" src="https://github.com/user-attachments/assets/c39c8f43-bf2b-4075-9bec-5f6932ae2c94" />
7. In the **Deploy** section, set the **Start Command** to:
   ```bash
   node backend/index.js
   ```

### 2. Add environment variables

1. In the left menu, under **Manage**, go to **Environment**.
2. Add the following variables:

| Key | Value |
|-----|-------|
| `CLIENT_ID` | `paste_your_client_id_here` |
| `CLIENT_SECRET` | `paste_your_client_secret_here` |
| `REDIRECT_URI` | `your_render_project_url` |

For `REDIRECT_URI`, use the URL of your Render project (you can find it at the top of the web service's dashboard). It's **different** from the one in your local `.env` file.

### 3. Add the Render URL to Spotify

Go back to your app on the [Spotify Dashboard](https://developer.spotify.com/dashboard) and add your Render URL to the **Redirect URIs**, just like you did for the local one.

### 4. Deploy

In the Render dashboard, click **Deploy Latest Commit**.

### 5. Add your friends

On the Spotify Dashboard, go to **User Management** and add your friends using the email registered to their Spotify Premium account. They don't need to verify anything on their side: they can just open your app's URL.

You and your friends are ready to go! 🎉

## 🎧 How to Use the App?

### Log in
 
1. Open the app and click the login button.
2. The first time, you'll be redirected to a Spotify page asking you to authorize the app to act on your account (controlling playback, creating/deleting playlists, etc.).
3. After accepting, you'll land on your app's dashboard.
<img width="601" height="470" alt="Jam dashboard" src="https://github.com/user-attachments/assets/0a7680c1-d4bb-4d3c-be79-0d32fe53caac" />

### Start a jam
 
1. Click the hamburger menu, then click `Create Jam` and choose a name.
2. A search bar, playlist container and player appear. You can already start adding songs!

<img width="870" height="650" alt="image" src="https://github.com/user-attachments/assets/9764073f-079a-4ed0-b4f2-56e9b01fa400" />

### Invite a friend
 
1. Copy the **Playlist ID** shown at the top of your jam and share it with your friend.
2. Your friend clicks `Join Jam` in the hamburger menu and types in the `Playlist ID` you shared.
### Listen together
 
You're both good to go! Whenever someone does something (adding or removing a song, changing tracks, play/pause), the change is sent to everyone else in the jam.
