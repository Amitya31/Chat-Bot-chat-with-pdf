import { useState } from 'react'
import './App.css'
import axios from 'axios'

interface userMessage {
  role: 'user'|'assistant',
  content:string
}

function App() {
  const [input,setInput] = useState<string>('')
  const [messages,setMessages] = useState<userMessage[]>([])
  const [loading,setLoading] = useState<boolean>()

  const getResponse = async (message:string)=>{
    const res = await axios.post('http://localhost:3000/chat',{
      message,
    })
    const data = await res.data;
    console.log(data)
    setLoading(false)
    return data;
    
  }

  const handleClick = async () => {
    const text = input.trim()
    if (text) {
      setMessages((prev)=>[...prev,{'role':'user',content:text}]) 
      setInput('') 
    }
    setLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const response = await getResponse(text);
    console.log(response.message);

    setMessages((prev) => [
      ...prev,
      { role: 'assistant', content: response.message },
    ])
    setLoading(false);

  }
  
  const handleKeyDown = (e:React.KeyboardEvent<HTMLTextAreaElement>)=>{
    if(e.key==='Enter' && !e.shiftKey){
      e.preventDefault();
      handleClick()
    }
  }
  return (
    <>
      <div className='bg-neutral-900 overflow-x-hidden min-h-screen'>
        <div className='container mx-auto max-w-3xl text-white pb-40 px-2'>
          {/*User text*/}
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`my-2 p-3 rounded-xl max-w-fit ${
                msg.role === 'user'
                  ? 'bg-neutral-800 ml-auto'
                  : 'bg-blue-800 mr-auto'
              }`}
            >
              {msg.role === 'user' ? (
                msg.content
              ) : loading && msg.content === '' ? (
                <div className="flex gap-2">
                  <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                  <span className="w-2 h-2 bg-white rounded-full animate-pulse delay-200"></span>
                  <span className="w-2 h-2 bg-white rounded-full animate-pulse delay-400"></span>
                </div>
              ) : (
                msg.content
              )}
            </div>
          ))}
          
          {/*Bottom text area goes here*/}
          <div className='fixed inset-x-0 bottom-0 flex items-center justify-center bg-neutral-900'>
            <div className='bg-neutral-800 p-2 rounded-3xl max-w-3xl w-full mb-4'>
          <textarea className='w-full resize-none outline-0 p-2 overflow-hidden' rows={2} value={input} onKeyDown={handleKeyDown} onChange={(e) => setInput(e.target.value)} />
            <div className='flex justify-end'>
              <button className='bg-white px-4 py-1 rounded-full text-black' onClick={handleClick}>Ask</button>
            </div>
          </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default App
