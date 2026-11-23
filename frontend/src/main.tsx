import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, createHashRouter, RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App.tsx'
import 'bootstrap/dist/css/bootstrap.min.css';

import './styles/globals.css'
import './styles/navbar.css'
import './styles/playlist.css'
import './styles/search.css'
import './styles/popup.css'


const isElectron = navigator.userAgent.includes('Electron');
const router = isElectron 
? createHashRouter([{ path: "/", element: <App/>}]) 
: createBrowserRouter([{ path: "/", element: <App/>}]);

const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
    <QueryClientProvider client={queryClient}>
        <StrictMode>
            <RouterProvider router={router}/>
        </StrictMode>
    </QueryClientProvider>
)
