import './App.css'
import Login from "./Login";
import Dashboard from "./Dashboard";


function App() {
    //If we are logged in, there is a code in the URL, to use to get our access token
    const code = new URLSearchParams(window.location.search).get("code")
    const accessToken = localStorage.getItem("accessToken");


    console.log("TOKEN: " + accessToken)
    // localStorage.setItem("accessToken", "TEST");
    //TODO: Mettre le accesstoken dans le storage


    // if(code === null && accessToken === null)
    // {
    //     return <Login />;
    // }

    // return <Dashboard code={code} />;

    return (
        <>
            { code === null ? <Login /> : <Dashboard code={code} /> }


            {/* { localStorage.getItem("accessToken") === null ? <Login /> : <Dashboard code={code} /> } */}

            {/* //TODO: Faire storage de token, redirect si expire */}
        </>
    );
}

export default App;