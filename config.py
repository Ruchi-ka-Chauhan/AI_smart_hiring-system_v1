import os
from dotenv import load_dotenv
load_dotenv()
class Config:
    GROQ_API_KEY=os.getenv("GROQ_API_KEY")
    MODEL_NAME=os.getenv("LLM_MODEL")
    TEMPERATURE=os.getenv("TEMPERATURE")