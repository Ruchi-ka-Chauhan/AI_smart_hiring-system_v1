import os
from dotenv import load_dotenv
load_dotenv()
class Config:
    GOOGLE_API_KEY=os.getenv("GEMINI_API_KEY")
    MODEL_NAME=os.getenv("LLM_MODEL")
    TEMPERATURE=os.getenv("TEMPERATURE")
    # print("MODEL_NAME =",os.getenv("MODEL_LLM"))
    # print("GROQ_API_KEY loaded =",bool(os.getenv("GROQ_API_KEY")))
