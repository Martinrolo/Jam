import { useEffect, useRef, useState } from "react";
import './App.css'
import Login from "./Login";
import WebPlayback from "./WebPlayer";
import Dashboard from "./Dashboard";


function App() {
    //If we are logged in, there is a code in the URL, to use to get our access token
    const code = new URLSearchParams(window.location.search).get("code")

    return (
        <>
            { code === null ? <Login /> : <Dashboard code={code} /> }
        </>
    );
}

export default App;