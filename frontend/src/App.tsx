import './App.css'
import Login from "./Login";
import Dashboard from "./Dashboard";


function App() {
    //If we are logged in, there is a code in the URL, to use to get our access token
    const code = new URLSearchParams(window.location.search).get("code")

    console.log("TOKEN: " + localStorage.getItem("accessToken"))

    return (
        <>
            { code === null ? <Login /> : <Dashboard code={code} /> }
            {/* { localStorage.getItem("accessToken") === null ? <Login /> : <Dashboard code={code} /> } */}

            {/* //TODO: Faire storage de token, redirect si expire */}
        </>
    );
}

export default App;