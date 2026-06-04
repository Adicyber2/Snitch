
import { RouterProvider } from 'react-router'
import { routes } from './app.routes'
import './App.css'
import { useSelector } from 'react-redux'
import { useAuth } from '../feature/auth/hook/useAuth'
import { useEffect } from 'react'

function App() {
  
  const {handleGetMe} = useAuth()
  const user = useSelector(state => state.auth.user)

  console.log(user)

  useEffect(()=>{
    handleGetMe()
  },[])
  return (
    <>
        <RouterProvider router={routes}/>
    </>

  )
}

export default App
