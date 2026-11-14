import { API } from "./misc/constants";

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
                <button
                    className="btn-spotify"
                    onClick={() => login().catch(console.error)}
                >
                    Request Authorization
                </button>
            </header>
        </div>
    );
}

export default Login;