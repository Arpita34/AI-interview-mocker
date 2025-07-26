"use client"
import Webcam  from 'react-webcam'
import Image from 'next/image'
import React, { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import useSpeechToText from 'react-hook-speech-to-text';
import { Mic, StopCircle } from 'lucide-react'
import { toast } from 'sonner'
import { getFeedbackFromAnswer} from '@/utils/GeminiAIModal'
import { db } from '@/utils/db'
import { useUser } from '@clerk/nextjs'
import moment from 'moment'
import { UserAnswer } from '@/utils/schema'
function RecordAnswerSection(
  {mockInterviewQuestion,activeQuestionIndex,interviewData}) {
 
 
    const [userAnswer,setUserAnswer]=useState('');
    const {user}=useUser();
    const [loading,setLoading]=useState(false)
      const {
    error,
    interimResult,
    isRecording,
    results,
    startSpeechToText,
    stopSpeechToText,
    setResults
    
  } = useSpeechToText({
    continuous: true,
    useLegacyResults: false
  });

  useEffect(()=>{
results.map((result)=>{
    setUserAnswer(prevAns=>prevAns+result?.transcript)
})
  },[results])

  useEffect(()=>{
if(!isRecording && userAnswer.length>10){
 UpdateUserAnswer();
}


  },[userAnswer])

const StartStopRecording=async()=>{
  if(isRecording){
    stopSpeechToText()

   
  }

else{
    startSpeechToText()
  }
}

const UpdateUserAnswer=async()=>{


  setLoading(true);
const feedbackPrompt = `
Question: ${mockInterviewQuestion[activeQuestionIndex]?.question}
User Answer: ${userAnswer}

Based on the given answer, provide a rating (out of 10) and suggest areas of improvement(if any) in 3–5 lines
to improve it in JSON format with rating field and feedback field",.
`;

const rawFeedback = await getFeedbackFromAnswer(feedbackPrompt);

// Clean the ```json ... ``` block
const cleanedFeedback = rawFeedback
  .replace(/^```json\s*/, '')
  .replace(/```[\s\n]*$/, '')
  .trim();

let parsed;
try {
  parsed = JSON.parse(cleanedFeedback);
  console.log("Parsed Feedback:", parsed);

  const resp=await db.insert(UserAnswer)
  .values({
    mockIdRef:interviewData?.mockId,
    question:mockInterviewQuestion[activeQuestionIndex]?.question,
    correctAns:mockInterviewQuestion[activeQuestionIndex]?.answer,
    userAns:userAnswer,
    feedback:parsed?.feedback,
    rating:parsed?.rating,
    userEmail:user?.primaryEmailAddress?.emailAddress,
    createdAt:moment().format('DD-MM-YYYY')
  })
  
  if(resp){
    toast('User answer recorded successfully')
     setUserAnswer('')
     setResults([]);
  }

  setResults([])
 
  setLoading(false)
} catch (err) {
  console.error("JSON parsing failed:", err, cleanedFeedback);
}
}
  return (
    <div className='flex items-center justify-center flex-col'>
    <div className='flex flex-col mt-20 justify-center items-center bg-black'>
        <Image src={'/image.png'} alt=" "width={400} height={400}
        className='absolute'/>
       
        <Webcam mirrored={true}
        style={{
            height:300,
            width:'100%',
            zIndex:10,

        }}
        />
        </div>
        <Button 
        disabled={loading}
        variant="outline" className='my-10'
        onClick={StartStopRecording}>
       {isRecording?
       <h2 className='text-red-600 flex gap-2'>
        <StopCircle/> Stop Recording
        </h2>

        :
        <span className='text-primary gap-2 items-center'>
        <Mic/>Record Answer</span>}</Button>
      
        </div>
  )
}

export default RecordAnswerSection