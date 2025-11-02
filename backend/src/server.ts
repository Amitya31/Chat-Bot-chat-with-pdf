import express, { type Request, type Response } from 'express';
import cors from 'cors';
import {generate} from './chatbot.js'

const app = express();

const port = 3000;
app.use(express.json())
app.use(cors())


app.get('/',(req:Request,res:Response)=>{
    res.send('Hello world')
})

app.post('/chat', async (req:Request,res:Response)=>{
    try{
        const {message} = req.body;
        console.log(message)
        const result = await generate(message)

        return res.json({
            message:result,
        })
    }catch(err){
        if(err instanceof Error){
            console.log("message:",err.message)
        }
    }

})

app.listen(port,()=>{
    console.log(`app listening on port ${port}`)
})

