import express, {} from 'express';
import cors from 'cors';
import { generate } from './chatbot.js';
const app = express();
const port = 3000;
app.use(express.json());
app.use(cors());
app.get('/', (req, res) => {
    res.send('Hello world');
});
app.post('/chat', async (req, res) => {
    try {
        const { message } = req.body;
        console.log(message);
        const result = await generate(message);
        return res.json({
            message: result,
        });
    }
    catch (err) {
        if (err instanceof Error) {
            console.log("message:", err.message);
        }
    }
});
app.listen(port, () => {
    console.log(`app listening on port ${port}`);
});
//# sourceMappingURL=server.js.map