"use client"

import { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { chat_service, useAppData } from "./AppContext";

interface SocketContextType {
    socket: Socket | null;
    onlineUsers: string[]

}

const socketContext = createContext<SocketContextType>({
    socket: null,
    onlineUsers: []

})

interface ProviderProps {
    children: React.ReactNode;
}

export const SocketProvider = ({ children }: ProviderProps) => {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
    const { user } = useAppData();
    console.log(user,"aaaaa");
    

    useEffect(() => {
        console.log(user?._id, "userId");

        if(!user?._id) return;

        const newSocket = io(chat_service,{
            query:{userId: user._id}
        })
        console.log(newSocket, "newSocket");
        
        setSocket(newSocket);

        newSocket.on("getOnlineUsers", (users: string[]) => {
            setOnlineUsers(users);
        })

        return () => {
            newSocket.disconnect();
        }
    },[user?._id])
    return (
        <socketContext.Provider value={{ socket, onlineUsers }}>
            {children}
        </socketContext.Provider>
    );
};

export const SocketData = () => useContext(socketContext);
