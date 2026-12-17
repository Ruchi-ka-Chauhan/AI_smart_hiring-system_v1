
from typing import TypedDict, Any


class AgentState(TypedDict):

    # Resume and job details
    resume: str
    job_description: str

    # Resume review
    qualification: bool
    resume_score: int
    feedback: str
    candidate_status: str
    matched_skills: list[str]
    missing_skills: list[str]

    # Adaptive technical assessment
    assessment_question: str
    assessment_level: str
    assessment_topic: str
    assessment_question_number: int
    assessment_max_questions: int
    assessment_answer: str
    assessment_answers: list[dict[str, Any]]
    assessment_score: int
    assessment_feedback: str
    assessment_strengths: list[str]
    assessment_improvement_areas: list[str]
    assessment_complete: bool

    # Existing practical task
    assigned_task: str
    task_description: str
    submitted_task: str
    task_passed: bool
    review_score: int
    review_feedback: str

    # Human interview
    human_interviewer: str
    interview_feedback: str

    # Final decision
    final_status: str
