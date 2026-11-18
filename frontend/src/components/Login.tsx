import { Button } from "react-bootstrap";
import { API } from "../misc/constants";

import '../styles/login.css'

async function login() {
    const res = await fetch(`${API}/requestAuthorization`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    //save the state to verify it later, and redirect
    const { url, state } = await res.json();
    sessionStorage.setItem("state", state);
    window.location.href = url;
}

function Login() {
    return (
        <div className="App">
            <header className="App-header">
                <Button className="btn-green" onClick={() => login().catch(console.error)}>Request Authorization</Button>
            </header>
        </div>
    );
}

export default Login;