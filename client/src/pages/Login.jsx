import React from 'react'
import { useState, useContext } from 'react'
import { assets } from '../assets/assets.js'
import { useNavigate } from 'react-router-dom'
import { AppContent } from '../context/AppContext.jsx'
import axios from 'axios'
import { toast } from 'react-toastify' 

function Login() {
  const navigate = useNavigate();
  const {backendUrl , setIsLoggedIn , getUserData} = useContext(AppContent)

  const [state , setState] = useState('Sign Up')
  const [name , setName] = useState('')
  const[email , setEmail] = useState('')
  const[password , setPassword] = useState('')

  const onsubmitHandler = async (e)=>{
    try{
      e.preventDefault();
      axios.defaults.withCredentials = true

      if(state === 'Sign Up'){
        const {data} = await axios.post(backendUrl+'/api/auth/register' , {name,email, password})
        if(data.success){
          setIsLoggedIn(true);
          getUserData();
          navigate('/')
        }else{
          toast.error(data.message);
        }
      }
      else{
        const {data} = await axios.post(backendUrl+'/api/auth/login' , {email, password})
        if(data.success){
          setIsLoggedIn(true);
          getUserData();
          navigate('/')
        }else{
          toast.error(data.message);
        }
      }
    }
    catch(error){
      toast.error(error.message);
    }
  }

  return (
    <div className='relative min-h-screen flex items-center justify-center px-4 sm:px-6'>

      <div className="absolute inset-0">
        <img src={assets.hero} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/70"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.5),transparent_60%)]"></div>
      </div>

      <div className='relative z-10 w-full max-w-md p-6 sm:p-8 rounded-2xl 
        bg-white/10 backdrop-blur-xl border border-white/20 
        shadow-[0_0_40px_rgba(0,0,0,0.6)] text-white'>

        <button
          onClick={() => navigate('/')}
          className="absolute top-4 left-4 text-xs sm:text-sm bg-white/10 px-3 py-1 rounded-full border border-white/20 hover:bg-white/20"
        >
          ← Back
        </button>

        <h2 className='text-2xl sm:text-3xl font-bold text-center mb-2'>
          {state === 'Sign Up' ? 'Create Account' : 'Welcome Back'}
        </h2>

        <p className='text-center text-gray-300 mb-6 text-sm'>
          {state === 'Sign Up' ? 'Join Travely today' : 'Login to continue'}
        </p>

        <form onSubmit={onsubmitHandler}>

          {state === 'Sign Up' && (
            <div className='flex mb-4 items-center gap-3 px-5 py-3 rounded-full bg-white/10 border border-white/20'>
              <img src={assets.person_icon} />
              <input value={name} onChange={e=>setName(e.target.value)}
                type="text" placeholder='Full Name'
                className='bg-transparent outline-none w-full text-white' required/>
            </div>
          )}

          <div className='flex mb-4 items-center gap-3 px-5 py-3 rounded-full bg-white/10 border border-white/20'>
            <img src={assets.mail_icon} />
            <input value={email} onChange={e=>setEmail(e.target.value)}
              type="email" placeholder='Email'
              className='bg-transparent outline-none w-full text-white' required/>
          </div>

          <div className='flex mb-4 items-center gap-3 px-5 py-3 rounded-full bg-white/10 border border-white/20'>
            <img src={assets.lock_icon} />
            <input value={password} onChange={e=>setPassword(e.target.value)}
              type="password" placeholder='Password'
              className='bg-transparent outline-none w-full text-white' required/>
          </div>

          <p onClick={()=>navigate('/reset-password')}
            className='mb-4 text-green-400 cursor-pointer text-sm'>
            Forgot password?
          </p>

          <button className='w-full py-3 rounded-full 
            bg-gradient-to-r from-green-400 to-green-500
            shadow-[0_0_25px_rgba(34,197,94,0.6)]
            hover:scale-105 transition'>
            {state}
          </button>
        </form>

        <p className='text-center text-gray-300 text-sm mt-4'>
          {state === 'Sign Up' ? 'Already have an account?' : "Don't have an account?"}{' '}
          <span className='text-green-400 cursor-pointer'
            onClick={()=>setState(state==='Sign Up'?'Login':'Sign Up')}>
            {state==='Sign Up'?'Login':'Sign Up'}
          </span>
        </p>

      </div>
    </div>
  )
}

export default Login