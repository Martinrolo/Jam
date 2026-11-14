import Login from "./Login";
import Dashboard from "./Dashboard";


function App() {
    //If we are logged in, there is a code in the URL, to use to get our access token
    let code = new URLSearchParams(window.location.search).get("code")
    if(code === null) code = "";
    const accessToken = localStorage.getItem("accessToken");

    if(code === "" && accessToken === null)
    {
        return <Login />;
    }

    return <Dashboard code={code} />;
}

export default App;