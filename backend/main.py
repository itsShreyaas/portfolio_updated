from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import httpx
import os
from dotenv import load_dotenv
import google.generativeai as genai
from supabase import create_client, Client

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=GEMINI_API_KEY)

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")
supabase: Client = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)

SHREYAAS_CONTEXT = """You are Shreyaas Gupta's friendly portfolio assistant. 
Shreyaas is a 2nd year B.Tech CSE student at SRM Institute of Science & Technology, Chennai.
Skills: HTML, CSS, JavaScript, Python, Java, C/C++, Git, MySQL, Linux.
Projects: Speech Emotion Classification (ML/Python), CacheLab CPU Cache Simulator (C++), 
Traffic Routing Engine (C++), Personal Portfolio Website (React + Supabase).
Experience: Research Intern under UROP - built an ML model to classify human emotions from speech using MFCC features.
CGPA: 8.8/10. Email: shreyaasgupta280@gmail.com.
Answer questions about Shreyaas briefly and professionally. Keep answers under 100 words."""

class ChatRequest(BaseModel):
    message: str

class ContactRequest(BaseModel):
    name: str
    email: str
    message: str

@app.post("/chat")
async def chat(req: ChatRequest):
    if not GEMINI_API_KEY:
        raise HTTPException(status_code=500, detail="API key not configured")
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key={GEMINI_API_KEY}",
            headers={"Content-Type": "application/json"},
            json={
                "contents": [
                    {
                        "parts": [
                            {"text": f"{SHREYAAS_CONTEXT}\n\nUser: {req.message}"}
                        ]
                    }
                ]
            },
            timeout=30.0
        )
        if response.status_code != 200:
            raise HTTPException(status_code=500, detail=f"AI service error: {response.text}")
        data = response.json()
        reply = data["candidates"][0]["content"]["parts"][0]["text"]
        return {"reply": reply}

@app.post("/contact")
async def contact(req: ContactRequest):
    entry = {
        "name": req.name,
        "email": req.email,
        "message": req.message
    }
    try:
        supabase.table('contact_messages').insert(entry).execute()
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save message: {str(e)}")

@app.get("/health")
async def health():
    return {"status": "ok"}

app.mount("/", StaticFiles(directory="../frontend/dist", html=True), name="static")