import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import App from './App.tsx'
import 'bootstrap/dist/css/bootstrap.min.css';

import './styles/globals.css'
import './styles/navbar.css'
import './styles/playlist.css'
import './styles/search.css'
import './styles/popup.css'

const router = createBrowserRouter([
  { path: "/", element: <App/>},
]);

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <RouterProvider router={router}/>
    </StrictMode>,
)
