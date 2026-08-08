from pydantic import BaseModel,Field

class ResumeReviewSchema(BaseModel):
    matched_skills: list[str]=Field(description="List of technical and professional skills")
    missing_skills: list[str]=Field(description="List of required job skills that are missing from the candidate's resume.")
    experience: int
    feedback:str=Field(description="feedback after resume analyser")

class TaskAssignmentSchema(BaseModel):

    assigned_task:str=Field(description="assign technical task based on job description")
    task_description:str=Field(description="detailed explanation of assign task")


class TaskReviewSchema(BaseModel):
    review_score: float = Field(description="Score out of 100")
    review_feedback: str = Field(description="2-3 line feedback")

class FinalDecisionSchema(BaseModel):
    final_status:str=Field(description="final decision is candidate hired or not") 