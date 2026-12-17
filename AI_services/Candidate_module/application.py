class Application:
    def __init__(self,application_id,candidate_id,job_id,resume,candidate_status, resume_score,assigned_task,task_description,task_difficulty,submitted_task,task_passed,review_score,review_feedback,interview_decision,interview_feedback,final_status):
        self.application_id=application_id
        self.candidate_id=candidate_id
        self.job_id=job_id
        self.resume=resume
        self.candidate_status= candidate_status
        self.resume_score=resume_score
        self.assigned_task=assigned_task
        self.task_description=task_description
        self.task_difficulty=task_difficulty
        self.submitted_task=submitted_task
        self.task_passed=task_passed
        self.review_score=review_score
        self.review_feedback=review_feedback
        self.interview_decision=interview_decision
        self.interview_feedback=interview_feedback
        self.final_status=final_status
