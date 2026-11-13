import { useEffect, useRef, useState } from "react";
import './App.css'
import Login from "./Login";
import WebPlayback from "./WebPlayer";

const API = '/api'

function App() {

    const [token, setToken] = useState('');

    useEffect(() => {
        console.log("IN APP")
        async function getToken() {
            const response = await fetch(`${API}/getToken`);
            const json = await response.json();
            console.log(json.access_token)
            setToken(json.access_token);
        }

        getToken();

    }, []);

    return (
        <>
            { token === undefined ? <Login onToken={setToken} /> : <WebPlayback token={token} /> }
        </>
    );
}

export default App;