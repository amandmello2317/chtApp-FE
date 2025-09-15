"use client"

import axios from 'axios'
import { ChevronLeft, Lock } from 'lucide-react'
import { redirect, useRouter, useSearchParams } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'
import Cookies from 'js-cookie'
import { useAppData } from '@/context/AppContext'
import Loading from './Loading'
import toast from 'react-hot-toast'

const VerifyOtp = () => {
    const {isAuth, setIsAuth, setUser, loading: userLoading, fetchChats, fetchUsers} = useAppData()
  const [loading, setLoading] = useState<boolean>(false)
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""])
  const [error, setError] = useState<string>("")
  const [resendLoading, setResendLoading] = useState<boolean>(false)
  const [timer, setTimer] = useState<number>(60)
  const inputRefs = useRef<Array<HTMLInputElement | null>>([])

  const router = useRouter()


  const searchParams = useSearchParams()
  const email: string = searchParams.get("email") || ""

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);
  console.log(timer);


  const handleInputChange = (index: number, value: string) => {

    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError("");

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index]) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text");
    const digits = pastedData.replace(/\D/g, "").split("").slice(0, 6);
    if (digits.length === 0) return;
    const newOtp = [...otp];
    for (let i = 0; i < digits.length; i++) {
      newOtp[i] = digits[i];
    }
    setOtp(newOtp);
    inputRefs.current[5]?.focus();


  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const enteredOtp = otp.join("");
    if (enteredOtp.length < 6) {
      setError("Please enter a valid 6-digit OTP");
      return;
    }
    // Call API to verify OTP
    // alert(`OTP Entered: ${enteredOtp}`);
    setError("");
    try {
      const { data } = await axios.post(`${process.env.NEXT_PUBLIC_USER_SERVICE_URL}/api/v1/verifyUser`, {
        email,
        otp: enteredOtp
      });
      toast.success(`OTP Verified: ${data.message}`);
      
      Cookies.set("token", data.token, {
        expires: 7,
        secure: false,
        path: "/"
      });
    
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
      setUser(data.user);
      setIsAuth(true);
        fetchChats();
      fetchUsers();
    } catch (error) {
      console.log(error);
      
      setError((error as any).response?.data?.message || "Error verifying OTP");
    }
  }

  const handleResend = async () => {
    setResendLoading(true);
    setError("");
    try {
      const { data } = await axios.post(`${process.env.NEXT_PUBLIC_USER_SERVICE_URL}/api/v1/login`, {
        email
      });
      alert(`OTP Resent: ${data.message}`);
      setTimer(60);
    } catch (error) {
      console.log(error);
      setError((error as any).response?.data?.message || "Error resending OTP");
    } finally {
      setResendLoading(false);
    }
  }
  if(userLoading) return <Loading />
  if(isAuth) redirect('/chat')
  return (
    <div className='min-h-screen bg-gray-900 flex items-center justify-center p-4'>
      <div className='max-w-md w-full'>
        <div className='bg-gray-700 rounded-lg p-8'>
          <div className='text-center mb-8 relative'>
            <button onClick={() => router.back()} className='absolute top-0 left-0 p-2 text-gray-300 hover:text-white'>
              <ChevronLeft className='w-6 h-6' />
            </button>
            <div className='mx-auto w-20 h-20 bg-blue-600 rounded-lg flex items-center justify-center mb-6'>
              <Lock size={40} className='text-white' />
            </div>
            <h1 className='text-3xl font-bold text-white mb-2'>Verify your email</h1>
            <p className='text-gray-400'>We have sent a verification email to your email address. Please enter the OTP to verify your account.</p>
            <p className='text-blue-400'>{email}</p>
          </div>

          <form className='space-y-4' onSubmit={handleSubmit}>
            <div className='flex justify-between'>
              {otp.map((data, index) => (
                <input
                  key={index}
                  // type='number'
                  maxLength={1}
                  className='w-12 h-12 text-center rounded-lg bg-gray-600 text-white text-2xl'
                  value={data}
                  onChange={(e) => handleInputChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={handlePaste}
                //   ref={(el: HTMLInputElement | null) => (inputRefs.current[index] = el)}
                   ref={(el) => {
                    inputRefs.current[index] = el;
                  }}
                />
              ))}
            </div>
            {
              error && <p className='text-red-500 text-sm text-center'>{error}</p>
            }
            <button
              type='submit' className='w-full p-2 rounded-lg bg-blue-600 text-white cursor-pointer'
            // disabled={loading}
            >
              {loading ? 'Loading...' : 'Continue'}
            </button>
          </form>

          <div className='mt-6 text-center'>
            <p className='text-gray-400 text-sm text-center'>
              Didn't receive the OTP?
            </p>
            {
              timer > 0 ? <p className='text-gray-400 text-sm text-center'>Resend OTP in {timer} seconds</p> : <button className='text-blue-400 cursor-pointer text-center' disabled={resendLoading} onClick={handleResend}>{resendLoading ? "Sending..." : "Resend OTP"}</button>
            }
          </div>
        </div>
      </div>
    </div>
  )
}

export default VerifyOtp

