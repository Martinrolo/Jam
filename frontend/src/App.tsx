import Login from "./components/Login";
import Dashboard from "./components/Dashboard";

function App() {
    const code = new URLSearchParams(window.location.search).get("code") ?? "";
    const refreshToken = localStorage.getItem("refreshToken");

    if (!code && !refreshToken) {
        return <Login />;
    }

    return <Dashboard code={code} />;
}

export default App;