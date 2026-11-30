import express from 'express'

const app = express()

app.get('/',(req,res)=>{
    res.send('chai aur code')
})

app.get('/api/jokes',(req,res)=>{ // here we are using the standardrization of writing url of api
    const jokes= [
  {
    id: 1,
    title: "Atom Trust Issues",
    content: "Why don't scientists trust atoms? Because they make up everything!"
  },
  {
    id: 2,
    title: "Scarecrow Award",
    content: "Why did the scarecrow win an award? Because he was outstanding in his field!"
  },
  {
    id: 3,
    title: "Fake Noodle",
    content: "What do you call a fake noodle? An impasta!"
  },
  {
    id: 4,
    title: "Skeleton Fight",
    content: "Why don't skeletons fight each other? They don't have the guts."
  },
  {
    id: 5,
    title: "Broken Pencil",
    content: "What's the point of a broken pencil? Never mind, it's pointless."
  }
]
res.send(jokes)
})

const port=process.env.PORT || 3000

app.listen(port,()=>{
    console.log(`service is listining https://localhost:${port}`)
})