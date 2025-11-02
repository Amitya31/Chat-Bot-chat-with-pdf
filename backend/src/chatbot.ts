/*
*Implementation Plan
* Step 1: Indexing
* Load the documents -pdf - files from the specified directory
* Chunk the documents
* Generate vector embeddings for the chunks
* Store the embeddings in a vector database
* Step 2: Querying
* Implement a search function to query the vector database
* Return the most relevant documents based on the query
* Step 3: Using Chatbot
* Setup LLM
* Add retrieval step
* Pass input + retrieved documents to LLM
* Congratulations

*/
import readline from 'node:readline/promises';
import dotenv from 'dotenv'
import {tavily} from '@tavily/core'
dotenv.config({path:'.env'})

const grokAPi = process.env.GROQ_API_KEY;
const tvly_API_KEY = process.env.TAVILY_API_KEY as string;

import Groq from 'groq-sdk';

const grok = new Groq({apiKey: grokAPi})
const tvly = tavily({apiKey: tvly_API_KEY});

export async function generate(UserMessage:string){
    //const rl = readline.createInterface({input: process.stdin,output:process.stdout})
    const messages:any = [
        {
            role:'system',
            content:`You are a smart personal assistant
            If you know the answer to the answer to a question, answer it directly in plain English.
            If the answer requires realt-time, local, or up-to-date information, or if you don,t know the answer, use the available tools to find it.
            You have access to the following tool:
            
            webSearch(query: string): Use this search to search the internet for current or unknown information
            
            Decide when to use your own knowledge and when to use the tool.
            
            Example:
            Q: What is the capital of France?
            A: The capital of France is Paris
            
            Q: What's the weather in Mumbai right now ?
            A: (use the search tool to find the the latest weather)
            
            Q: Tell me the latest IT news.
            A: (use the search tool to get the latest news)
            
            current date and time: ${new Date().toUTCString}`// Search the laest information and real time data on the internet.
        },
        // {
        //     role:'user',
        //     content:"What is the current weather of mumbai",
        // }
    ]

    // top_p:0.2,
    // max_completion_tokens:1000, //maximum number of tokens generated in llm model
    // frequency_penalty:1,//sometimes it generate same token mumtiple times so to decrease that increase the frequency
    // presence_penalty: // if you want your llm to generate creative word you can increase the presence
    // response_format:{"type":"json_object"}, // to get structured data

    while(true){// this while loop allows to pass a question from the user
        //const question = await rl.question('You:')
        // if(question==='bye'){
        //     break;
        // }
        messages.push({
            role:'user',
            content:UserMessage,
        })

        while(true){ //this while loop allows to refine the answer more as more possible
        const completion= await grok.chat.completions.create({
            temperature:0, //temperature shows the randomness in the answer the more the value the more random it'll be
            
            model:"llama-3.3-70b-versatile",
            messages,
            // tool calling setup : tool calling allows to increase llm efficiency by using various tools like web Search to search the web
            // or tool calling for allowing to setup calendar and mark the dates for it or to get real time data
            tools:[
                {
                    type:'function',
                    function:{
                        name:'webSearch',
                        description:'Search the latest information and real time data on the internet',
                        parameters:{
                            type:'object',
                            properties: {
                                query:{
                                    type:'string',
                                    description: 'The search query to perform search on'
                                }
                            },
                            required:['query']
                        },
                    },
                },
            ],
            tool_choice:'auto',
        })

        messages.push(completion.choices[0]?.message)

        const toolCalls = completion.choices[0]?.message.tool_calls

        if(!toolCalls){
            return completion.choices[0]?.message.content;
        }

        for(const tool of toolCalls){
            //console.log(tool)
            const functionName = tool.function.name;
            const functionParams = tool.function.arguments;

            if(functionName==='webSearch'){
            const toolResult = await webSearch(JSON.parse(functionParams));
            // console.log('tool Result:',toolResult)

            messages.push({
                tool_call_id:tool.id,
                role: 'tool',
                name:functionName,
                content:toolResult
            })
            }
        }
     }
    }

    //rl.close()
   // console.log(JSON.stringify(completion.choices[0]?.message,null,2));

   

}


//@ts-ignore
async function webSearch({query}) {
    console.log('calling web Search...')
    const response = await tvly.search(query);

    const contentData = response.results.map(res=>res.content).join('/n/n');

    //console.log(contentData.join(","))
    //console.log("Response:",response);


    return contentData
}