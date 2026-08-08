from models.state import AgentState
from typing import Dict,Any
from services.llm_services import LLMService
from models.schema import ResumeReviewSchema
from prompts.Agent_prompt import RESUME_REVIEW_PROMPT
def resume_review(state:AgentState)->Dict[str,Any]:
    resume=state["resume"]
    job_description=state["job_description"]


    prompt = RESUME_REVIEW_PROMPT.format(
     resume=resume,
     job_description=job_description
 )  
    service = LLMService()
    llm = service.get_llm()
    
    structured_model = llm.with_structured_output(ResumeReviewSchema)

    result= structured_model.invoke(prompt)
    total_required = len(result.matched_skills) + len(result.missing_skills)

    if total_required == 0:
            skill_score = 0
    else:
            skill_score = (
                len(result.matched_skills)
                / total_required
            ) * 100

    resume_score = round(skill_score)

    candidate_status = (
            "Qualified"
            if resume_score >= 50
            else "Not Qualified"
        ) 
    return{
        "matched_skills": result.matched_skills,
        "missing_skills": result.missing_skills,
        "experience": result.experience,
        "feedback":result.feedback,
        "resume_score": resume_score,
        "candidate_status":candidate_status
    }
    
    