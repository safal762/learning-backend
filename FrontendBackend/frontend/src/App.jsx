import { useEffect, useState } from 'react'
import './App.css'
import axios from 'axios'
function App() {
const [jokes,setJokes]=useState([])

useEffect(()=>{
axios.get('/api/jokes')  // here we will use proxy to remove the CORS error and to avoid writting http://localhost:3000 every time which fetching the url from backend 
// if we use proxy we do not need to write url every time and the server will think that the request is comming from the same url that we use in proxy 
// so CORS error will be resovled 
.then((response)=>{
  setJokes(response.data)  // here response.json like activity is all handaled by axios 
})
.catch((error)=>{
  console.log('e:',error)
})
},[])
  return (
    <div>
      <h1>jokes</h1>
      {jokes.map((joke)=>{
       return(  <div key={joke.id}>
          <h1>{joke.title}</h1>
          <p>{joke.content}</p>
        </div>)
      })}
    </div>
  )
}

export default App
