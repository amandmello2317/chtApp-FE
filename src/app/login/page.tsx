"use client"
import { login } from '@/api/auth';
import Loading from '@/components/Loading';
import { useAppData } from '@/context/AppContext';
import { Mail } from 'lucide-react'
import { redirect, useRouter } from 'next/navigation';

import React, { useState } from 'react'
import toast from 'react-hot-toast';

const LoginPage = () => {
    const [email, setEmail] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);

    const {isAuth , loading: userLoading} = useAppData()

    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent): Promise<void> => {
        e.preventDefault()
        setLoading(true);
        try {
        //   const {data} = await axios.post(`http://localhost:3001/api/v1/login`, { email });
        const {data} = await login(email);
        toast.success('Login successful! Redirecting...');
          router.push(`/verify?email=${email}`);
        } catch (error : any) {
            toast.error(error.response.data.message);
        } finally {
            setLoading(false);
        }
    }

    if(userLoading) return <Loading />
    if(isAuth) redirect('/chat')

  return (
    <div className='min-h-screen bg-gray-900 flex items-center justify-center p-4'>
        <div className='max-w-md w-full'>
                <div className='bg-gray-700 rounded-lg p-8'>
                        <div className='text-center mb-8'>
                            <div className='mx-auto w-20 h-20 bg-blue-600 rounded-lg flex items-center justify-center mb-6'>
                                <Mail size={40} className='text-white'/> 
                            </div>
                            <h1 className='text-3xl font-bold text-white mb-2'>Welcome To ChatApp!</h1>
                            <p className='text-gray-400'>Enter Your Email to continue your journey</p>

                        </div>

                        <form className='space-y-4' onSubmit={handleSubmit}>
                            <input type='email' placeholder='Email Address' className='w-full p-2 rounded-lg bg-gray-600 text-white' 
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            />
                            <button 
                            type='submit' className='w-full p-2 rounded-lg bg-blue-600 text-white cursor-pointer'
                            disabled={loading}
                            >
                                {loading ? 'Loading...' : 'Continue'}
                            </button>
                        </form>
                </div>
        </div>
    </div>
  )
}

export default LoginPage