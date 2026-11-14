import './App.css'
import Login from "./Login";
import Dashboard from "./Dashboard";


function App() {
    //If we are logged in, there is a code in the URL, to use to get our access token
    const code = new URLSearchParams(window.location.search).get("code")
    const accessToken = localStorage.getItem("accessToken");

    if(code === null && accessToken === null)
    {
        return <Login />;
    }

    return <Dashboard code={code} />;
}

export default App;