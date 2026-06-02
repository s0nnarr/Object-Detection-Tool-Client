import { useState } from 'react'
import './App.css'
import VideoStreamView from '../components/VideoStreamComponent/VideoStreamComponent'

function App() {
  const [count, setCount] = useState(0)

  return (
    
        <div>
          <VideoStreamView
            wsUrl='ws://localhost:8000/ws/inference'
          />
        </div>
  )
}

export default App
