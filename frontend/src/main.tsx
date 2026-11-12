import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { createBrowserRouter, Route, RouterProvider } from 'react-router-dom'
import RequireAuth from './RequireAuth.tsx'
import Dashboard from './Dashboard.tsx'

const router = createBrowserRouter([
  { path: "/", element: <RequireAuth/>},
  { path: "/dashboard", element: <Dashboard/>}
]);

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <RouterProvider router={router}/>
    </StrictMode>,
)
