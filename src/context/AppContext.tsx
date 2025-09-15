"use client"

import React, {  createContext, ReactNode, useContext, useEffect, useState } from "react"
import Cookies from "js-cookie"
import axios from "axios"
import toast, {Toaster} from 'react-hot-toast'

export const user_service = "http://localhost:3005"
export const chat_service = "http://localhost:3000"

export interface User {
    _id: string,
    email: string,
    name: string,
}

export interface Chat {
    _id: string,
    users: string[],
    latestMessage: {
        text: string,
        sender: string,
    },
    createdAt: string,
    updatedAt: string,
    unseenCount?: number,
}

export interface Chats {
    _id: string,
    user: string,
    chat: Chat,
    
}

interface AppContextType {
    user: User | null;
    loading: boolean;
    isAuth: boolean;
    setUser: React.Dispatch<React.SetStateAction<User | null>>;
    setIsAuth: React.Dispatch<React.SetStateAction<boolean>>;
    logoutUser?: () => Promise<void>;
    fetchChats: () => Promise<void>;
    fetchUsers: () => Promise<void>;
    chats: Chat[] | null;
    users: User[] | null;
    setChats?: React.Dispatch<React.SetStateAction<Chat[] | null>>;

}

const AppContext = createContext<AppContextType | undefined>(undefined)
interface AppContextProviderProps {
    children: ReactNode
}

export const AppProvider: React.FC<AppContextProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState<boolean>(true)
    const [isAuth, setIsAuth] = useState<boolean>(false)

    async function fetchUserData() {
        try {
            const token = Cookies.get("token")
            if (!token) {
                setLoading(false)
                return
            }
           const {data} = await axios.get(`${user_service}/api/v1/me`, {
               headers: {
                   Authorization: `Bearer ${token}`,
               },
           })
            setUser(data.user)
            setIsAuth(true)
            setLoading(false)
        } catch (err) {
            console.error("Error fetching user data:", err)
            setLoading(false)
        }
    }
    async function logoutUser() {
        Cookies.remove("token")
        setUser(null)
        setIsAuth(false)
        toast.success("Logged out successfully")
    }

    const [chats, setChats] = useState<Chat[] | null>(null)
    async function fetchChats() {
        const token = Cookies.get("token")
        try{
            const {data} = await axios.get(`${chat_service}/api/v1/chat/all`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
            setChats(data.chats)
        }catch {

        }
    }

    const [users , setUsers] = useState<User[] | null>(null)
    async function fetchUsers() {
        const token = Cookies.get("token")
        try{
            const {data} = await axios.get(`${user_service}/api/v1/user/all`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
            setUsers(data.users)
        }catch (error) {
            console.log(error);
        }
    }

    useEffect(() => {
        fetchUserData()
        fetchChats()
        fetchUsers()
    }, [])

    return (
        <AppContext.Provider value={{ user, loading, isAuth, setUser, setIsAuth, logoutUser, fetchChats, fetchUsers, chats, users, setChats }}>
            {children}
            <Toaster />
        </AppContext.Provider>
    )
}

export const useAppData = (): AppContextType => {
    const context = useContext(AppContext)
    if (!context) {
        throw new Error("useAppData must be used within an AppProvider")
    }
    return context
}