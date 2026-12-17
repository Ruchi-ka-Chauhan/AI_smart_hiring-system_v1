from typing import Dict, Any
from models.state import AgentState
from models.schema import TaskAssignmentSchema
from prompts.Agent_prompt import TASK_ASSIGNMENT_PROMPT
from services.llm_services import LLMService

def task_assignment(state:AgentState)->Dict[str,Any]:
    job_description=state["job_description"]

    prompt = TASK_ASSIGNMENT_PROMPT.format(
     job_description=job_description
    )
    service = LLMService()
    llm = service.get_llm()

    structured_llm=llm.with_structured_output(TaskAssignmentSchema)

    result=structured_llm.invoke(prompt)

    return{
        "assigned_task": result.assigned_task,
        "task_description":result.task_description
    }
