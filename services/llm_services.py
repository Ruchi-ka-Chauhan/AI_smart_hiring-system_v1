from langchain_groq import ChatGroq
from config import Config


class LLMService:

    def __init__(self):
        self.groq_key = Config.GROQ_API_KEY
        self.model_name = Config.MODEL_NAME
        self.temperature = Config.TEMPERATURE

        self.llm = ChatGroq(
            api_key=self.groq_key,
            model=self.model_name,
            temperature=self.temperature
        )

    def get_llm(self):
        return self.llm