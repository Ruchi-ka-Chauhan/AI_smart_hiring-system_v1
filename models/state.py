from typing import TypedDict

class AgentState(TypedDict):

    
    resume: str
    job_description : str


    qualification:bool
    resume_score:int
    feedback:str
    candidate_status: str

    assigned_task:str
    task_description:str 

    submitted_task: str

    task_passed:bool
    review_score:int
    review_feedback:str

    human_interviewer: str
    interview_feedback: str
    final_status:str
    matched_skills: list[str]
    missing_skills: list[str]