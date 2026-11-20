import { io, Socket } from 'socket.io-client';

let socket : Socket;

export function initSocket()
{
    socket = io({ autoConnect: false })
    return socket;
}

export function getSocket() 
{
    if (!socket) 
    {
        initSocket();
    }
    
    return socket
}