from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="JARVIS AI Assistant",
    description="Personal AI assistant backend",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict this before production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "assistant": "JARVIS",
        "status": "online",
        "message": "Welcome. JARVIS backend is running."
    }

@app.get("/health")
def health():
    return {"status": "healthy"}
