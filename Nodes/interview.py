#HITL CONCEPT :add human interviewer using interrupt()
#interrupt(): pause the workflow
#no llm required 
#with hitl checkpointer is almost mandatory becoz it saves data
from typing import Dict, Any
from models.state import AgentState
from langgraph.types import interrupt
def interview(state:AgentState)->Dict[str,Any]:
   decision = interrupt(
      {
        "message": "Review the candidate",
        "required_fields": [
            "decision",
            "feedback"
        ]
    }
   )
   return{
      "human_interviewer":decision["decision"],
      "interview_feedback": decision["feedback"]
   }