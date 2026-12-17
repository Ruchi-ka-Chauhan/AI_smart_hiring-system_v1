from langchain_google_genai import ChatGoogleGenerativeAI
from config import Config


class LLMService:

    def __init__(self):
        self.google_key = Config.GOOGLE_API_KEY
        self.model_name = Config.MODEL_NAME
        self.temperature = float(Config.TEMPERATURE)

        self.llm = ChatGoogleGenerativeAI(
            google_api_key=self.google_key,
            model=self.model_name,
            temperature=self.temperature,
            max_retries=3
        )

    def get_llm(self):
        return self.llm
