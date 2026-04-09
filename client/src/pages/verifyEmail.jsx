import React from 'react'
import { assets } from '../assets/assets.js'
import { useNavigate } from 'react-router-dom'
import { useContext , useEffect} from 'react'
import { AppContent } from '../context/AppContext.jsx'
import axios from 'axios'
import { toast } from 'react-toastify'

function VerifyEmail() {

  axios.defaults.withCredentials = true;

  const {backendUrl , isLoggedIn , userData , getUserData} = useContext(AppContent)
  const navigate = useNavigate();
  const inputRefs = React.useRef([]);

  const handleInput = (e,index)=>{
    if (e.target.value && index < inputRefs.current.length - 1){
      inputRefs.current[index+1].focus();
    }
  }

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !e.target.value && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste =(e)=>{
    const paste = e.clipboardData.getData('text');
    const pasteArray = paste.split('');
    pasteArray.forEach((char , index)=>{
      if(inputRefs.current[index]){
        inputRefs.current[index].value = char;
      }
    })
  }

  const onSubmitHandler = async (e)=>{
    try{
      e.preventDefault();
      const otpArray = inputRefs.current.map(e=>e.value)
      const otp = otpArray.join('');

      const {data} = await axios.post(
        backendUrl+'/api/auth/verify-account' , {otp}
      )

      if(data.success){
        toast.success(data.message)
        getUserData();
        navigate('/')
      }
      else{
        toast.error(data.message)
      }

    } catch(error){
      toast.error(error.message);
    }
  }

  useEffect(()=>{
    isLoggedIn && userData && userData.isAccountVerified && navigate('/')
  },[isLoggedIn , userData])

  return (
    <div className='relative min-h-screen flex items-center justify-center px-4 sm:px-6'>

      <div className="absolute inset-0">
        <img src={assets.hero} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/70"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.5),transparent_60%)]"></div>
      </div>

      <form onSubmit={onSubmitHandler}
        className='relative z-10 w-full max-w-md p-6 sm:p-8 rounded-2xl 
        bg-white/10 backdrop-blur-xl border border-white/20 
        text-white shadow-[0_0_40px_rgba(0,0,0,0.6)]'>

        <button
          onClick={() => navigate('/')}
          className="absolute top-4 left-4 text-xs sm:text-sm bg-white/10 px-3 py-1 rounded-full border border-white/20 hover:bg-white/20"
        >
          ← Back
        </button>

        <img
          src={assets.travelylogo}
          className='w-24 mx-auto mb-4 cursor-pointer'
          onClick={()=>navigate('/')}
        />

        <h1 className='text-xl sm:text-2xl font-semibold mb-2 text-center'>
          Verify Email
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
              className='w-10 h-10 sm:w-12 sm:h-12 bg-white/10 border border-white/20 
              text-white text-center text-lg rounded-md outline-none 
              focus:ring-2 focus:ring-green-400'
              ref={e=>inputRefs.current[index] = e}
              onInput={(e)=>handleInput(e, index)}
              onKeyDown={(e)=>handleKeyDown(e , index)}
            />
          ))}
        </div>

        <button className='w-full py-3 rounded-full 
          bg-gradient-to-r from-green-400 to-green-500
          shadow-[0_0_25px_rgba(34,197,94,0.6)]
          hover:scale-105 transition'>
          Verify Email
        </button>

      </form>
    </div>
  )
}

export default VerifyEmail