import React, { useState, useContext, useRef } from 'react'
import { assets } from '../assets/assets'
import { useNavigate } from 'react-router-dom'
import { AppContent } from '../context/AppContext'
import axios from 'axios'
import { toast } from 'react-toastify'

function ResetPassword() {

  const { backendUrl } = useContext(AppContent)
  const navigate = useNavigate()

  axios.defaults.withCredentials = true

  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [isEmailSent, setIsEmailSent] = useState(false)
  const [isOtpSubmitted, setIsOtpSubmitted] = useState(false)

  const inputRefs = useRef([])

  const onSubmitEmail = async (e) => {
    e.preventDefault()
    try {
      const { data } = await axios.post(
        backendUrl + '/api/auth/send-reset-otp',
        { email }
      )

      if (data.success) {
        toast.success(data.message)
        setIsEmailSent(true)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }

  const handleInput = (e, index) => {
    if (e.target.value && index < 5) {
      inputRefs.current[index + 1].focus()
    }
  }

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !e.target.value && index > 0) {
      inputRefs.current[index - 1].focus()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const paste = e.clipboardData.getData('text').slice(0, 6)

    paste.split('').forEach((char, index) => {
      if (inputRefs.current[index]) {
        inputRefs.current[index].value = char
      }
    })
  }

  const onSubmitOtp = (e) => {
    e.preventDefault()

    const otpArray = inputRefs.current.map(el => el.value)
    const enteredOtp = otpArray.join('')

    if (enteredOtp.length !== 6) {
      toast.error("Please enter valid 6 digit OTP")
      return
    }

    setOtp(enteredOtp)
    setIsOtpSubmitted(true)
  }

  const onSubmitNewPassword = async (e) => {
    e.preventDefault()

    try {
      const { data } = await axios.post(
        backendUrl + '/api/auth/reset-password',
        { email, otp, newPassword }
      )

      if (data.success) {
        toast.success(data.message)
        navigate('/login')
      } else {
        toast.error(data.message)
      }

    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }

  return (
    <div className='relative min-h-screen flex items-center justify-center px-4 sm:px-6'>

      <div className="absolute inset-0">
        <img src={assets.hero} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/70"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.5),transparent_60%)]"></div>
      </div>

      {!isEmailSent && (
        <form onSubmit={onSubmitEmail}
          className='relative z-10 w-full max-w-md p-6 sm:p-8 rounded-2xl 
          bg-white/10 backdrop-blur-xl border border-white/20 text-white'>

          <button
            onClick={() => navigate('/login')}
            className="absolute top-4 left-4 text-sm bg-white/10 px-3 py-1 rounded-full border border-white/20 hover:bg-white/20"
          >
            ← Back
          </button>

          <h1 className='text-2xl font-semibold mb-2 text-center'>
            Reset Password
          </h1>

          <p className='mb-6 text-gray-300 text-center text-sm'>
            Enter your registered email address.
          </p>

          <div className='mb-6 flex items-center gap-3 px-4 py-3 rounded-full bg-white/10 border border-white/20'>
            <img src={assets.mail_icon} className='w-5' />
            <input
              className='bg-transparent outline-none text-white w-full'
              type='email'
              placeholder='Email id'
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className='w-full py-3 bg-gradient-to-r from-green-400 to-green-500 rounded-full shadow-lg'>
            Send OTP
          </button>
        </form>
      )}

      {isEmailSent && !isOtpSubmitted && (
        <form onSubmit={onSubmitOtp}
          className='relative z-10 w-full max-w-md p-6 sm:p-8 rounded-2xl 
          bg-white/10 backdrop-blur-xl border border-white/20 text-white'>

          <button
            onClick={() => navigate('/login')}
            className="absolute top-4 left-4 text-sm bg-white/10 px-3 py-1 rounded-full border border-white/20"
          >
            ← Back
          </button>

          <h1 className='text-xl font-semibold mb-2 text-center'>
            Enter OTP
          </h1>

          <p className='mb-6 text-gray-300 text-center text-sm'>
            Enter the 6-digit code sent to your email.
          </p>

          <div className='flex justify-between gap-2 mb-6' onPaste={handlePaste}>
            {Array(6).fill(0).map((_, index) => (
              <input
                key={index}
                type="text"
                maxLength="1"
                className='w-10 h-10 sm:w-12 sm:h-12 bg-white/10 border border-white/20 text-white text-center rounded-md'
                ref={el => inputRefs.current[index] = el}
                onInput={(e) => handleInput(e, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
              />
            ))}
          </div>

          <button
            type="submit"
            className='w-full py-3 bg-gradient-to-r from-green-400 to-green-500 rounded-full'>
            Verify OTP
          </button>
        </form>
      )}

      {isEmailSent && isOtpSubmitted && (
        <form onSubmit={onSubmitNewPassword}
          className='relative z-10 w-full max-w-md p-6 sm:p-8 rounded-2xl 
          bg-white/10 backdrop-blur-xl border border-white/20 text-white'>

          <button
            onClick={() => navigate('/login')}
            className="absolute top-4 left-4 text-sm bg-white/10 px-3 py-1 rounded-full border border-white/20"
          >
            ← Back
          </button>

          <h1 className='text-2xl font-semibold mb-2 text-center'>
            Enter New Password
          </h1>

          <p className='mb-6 text-gray-300 text-center text-sm'>
            Enter your new password below.
          </p>

          <div className='mb-6 flex items-center gap-3 px-4 py-3 rounded-full bg-white/10 border border-white/20'>
            <img src={assets.lock_icon} className='w-5' />
            <input
              className='bg-transparent outline-none text-white w-full'
              type='password'
              placeholder='New password'
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className='w-full py-3 bg-gradient-to-r from-green-400 to-green-500 rounded-full'>
            Reset Password
          </button>
        </form>
      )}

    </div>
  )
}

export default ResetPassword