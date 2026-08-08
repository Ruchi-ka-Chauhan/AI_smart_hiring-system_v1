from typing import Dict, Any
from prompts.Agent_prompt import TASK_REVIEW_PROMPT
from models.schema import TaskReviewSchema
from services.llm_services import LLMService
from models.state import AgentState


def task_review(state: AgentState) -> Dict[str, Any]:

    resume = state["resume"]
    job_description = state["job_description"]

    assigned_task = state["assigned_task"]
    task_description = state["task_description"]
    submitted_task = state["submitted_task"]

    prompt = TASK_REVIEW_PROMPT.format(
        resume=resume,
        job_description=job_description,
        assigned_task=assigned_task,
        task_description=task_description,
        submitted_task=submitted_task
    )

    service = LLMService()
    llm = service.get_llm()

    structured_llm = llm.with_structured_output(TaskReviewSchema)

    result = structured_llm.invoke(prompt)
    task_passed = result.review_score >= 7.0

    return {
        "task_passed": task_passed,
        "review_score": result.review_score,
        "review_feedback": result.review_feedback
    }


#C:\Users\MM IT SOLUTION\Downloads\Ruchika_resume1.pdf
#C:\Users\MM IT SOLUTION\Downloads\Python_Full_Stack_Developer_Fresher_JD.pdf