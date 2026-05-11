import { useState } from 'react'
import './App.css'
import { VideoStreamComponent } from '../components/VideoStreamComponent/VideoStreamComponent'

function App() {
  const [count, setCount] = useState(0)

  return (
    
        <div>
          test
          <VideoStreamComponent />
        </div>
  )
}

export default App
