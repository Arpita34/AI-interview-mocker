"use client"
import React,{useState} from 'react'
import {Button} from "/components/ui/button"
import {Input} from "/components/ui/input"
//import { chatSession } from "@/utils/GeminiAIModal";
import { getInterviewQuestions } from "@/utils/GeminiAIModal";
// Update the import path to be relative or use an alias if configured
import {db} from '../../../utils/db.js';
import {MockInterview} from '../../../utils/schema.js';
import { v4 as uuidv4 } from 'uuid';


//const result = await getInterviewQuestions(InputPrompt);

import {Textarea} from "/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { LoaderCircle } from 'lucide-react';
import { useUser } from '@clerk/nextjs';
import moment from 'moment';
import { useRouter } from 'next/navigation';
function AddNewInterview() {
  const [openDialog, setOpenDialog] = useState(false);
  const [jobPosition, setJobPosition] = useState();
  const [jobDesc, setJobDesc] = useState();
  const [jobExperience, setjobExperience] = useState();
  const [loading,setLoading]=useState(false);
  const [jsonResponse,setJsoneResponse]=useState([]);
  const {user}=useUser();
  const router=useRouter();

  const onSubmit=async(e)=>{
    setLoading(true);
    e.preventDefault();
    console.log(jobPosition,jobDesc,jobExperience);


const InputPrompt = `
You are an API that returns only valid JSON.

Job Position: ${jobPosition}
Job Description: ${jobDesc}
Years of Experience: ${jobExperience}

Please return exactly ${process.env.NEXT_PUBLIC_INTERVIEW_QUESTION_COUNT} interview questions and answers in a **strictly valid JSON array** format with no extra commentary or explanation.

The format should be:

\`\`\`json
[
  {
    "question": "What is XYZ?",
    "answer": "XYZ is used for..."
  },
  ...
]
\`\`\`

Only include the JSON block inside triple backticks as shown above.
`;
  //const result=await chatSession.sendMessage(InputPrompt);
const result = await getInterviewQuestions(InputPrompt);

console.log("getInterviewQuestions result:", result);

try {
    // `result` is already the string — no need for result.response.text()
    const cleanedText = result
        .replace(/^```json\s*/, '')     // remove starting ```json
       .replace(/```[\s\n]*$/, '') // match closing ``` with optional trailing spaces or newlines
       // remove ending ```
        .trim();

        

    console.log("Cleaned JSON String:", cleanedText);

    //const parsed = JSON.parse(cleanedText);
    setJsoneResponse(JSON.parse(cleanedText));
   

    // if (Array.isArray(parsed)) {
    //     console.log("✅ Parsed Interview Questions:", parsed);
    //   //  setQuestions(parsed);  // Set state in React
    // } else {
    //     console.error("❌ Parsed JSON is not an array:", parsed);
    // }


setLoading(false);
 if(cleanedText){

 
 const resp=await db.insert(MockInterview)
      .values({
        mockId:uuidv4(),
        jsonMockResp:cleanedText,
        jobPosition:jobPosition,
        jobDesc:jobDesc,
        jobExperience:jobExperience,
        createdBy:user?.primaryEmailAddress?.emailAddress,
        createdAt:moment().format('DD-MM-yyyy')

      }).returning({mockId:MockInterview.mockId})

    console.log("Inserted ID:",resp)
     if(resp){
      setOpenDialog(false);
      router.push('/dashboard/interview/'+resp[0]?.mockId)
     }
    }else{
      console.log("ERROR")
    }
    
    } catch (err) {
    console.error("❌ Failed to parse JSON:", err);
}


}
  return (
    <div>
      <div className='p-10 border rounded-lg bg-secondary
      hover:scale-105 hover:shadow-md cursor-pointer transition-all'
      onClick={()=>setOpenDialog(true)}>
      
      <h2 className=' text-lg text-center'>+Add New</h2>
      </div>
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
  
  <DialogContent className='mx-w-2xl'>
    <DialogHeader>
      <DialogTitle className=' text-2xl'>Tell us more about your job interviewing</DialogTitle>
      <form onSubmit={onSubmit}>
      <DialogDescription>
       <div>
        <h2>Add details about your job position/role,Job description and years of experience</h2>
       <div className='mt-7 my-3'>
        <label>Job Role/Job Position</label>
        <Input placeholder='Ex. Software Engineer' required
        onChange={(event)=>setJobPosition(event.target.value)} />
        </div>
        <div className=' my-3'>
        <label>Job Description/Tech Stack(In Short)</label>
        <Textarea placeholder='Ex. React,Angular,NodeJS,MySQL etc' required 
        onChange={(event)=>setJobDesc(event.target.value)}/>
        </div>
        <div className='my-3'>
        <label>Years of experience</label>
        <Input placeholder='Ex.5' type='number'max='50' required
        onChange={(event)=>setjobExperience(event.target.value)} />
        </div>
        </div>
        <div className='flex gap-5 justify-end'>
          <Button type='button' variant="ghost" onClick={()=>setOpenDialog(false)}>Cancel</Button>
          <Button type='submit' disabled={loading}>
            {loading?
            <>
            <LoaderCircle className='animate-spin'/> 'Generating from AI'
            </>:'Start Interview' 
          }
            </Button>
        </div>
      </DialogDescription>
      </form>
    </DialogHeader>
  </DialogContent>
</Dialog>
      </div>
  )
}

export default AddNewInterview