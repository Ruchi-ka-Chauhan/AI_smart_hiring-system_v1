
from services.llm_services import LLMService

try:
    llm = LLMService().get_llm()
    response = llm.invoke("Reply with exactly: Gemini working")
    print("SUCCESS:", response.content)

except Exception as e:
    print("FAILED:", repr(e))
