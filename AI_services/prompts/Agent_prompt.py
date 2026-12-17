from langchain_core.prompts import ChatPromptTemplate

RESUME_REVIEW_PROMPT = """
You are an AI Resume Parser.

Compare the candidate's resume with the job description.

CANDIDATE RESUME:
{resume}

JOB DESCRIPTION:
{job_description}

Extract the following information:

- Candidate skills
- Candidate education
- Candidate years of experience
- Missing skills relevant to the job description
- Summary feedback based on the comparison

Instructions:
1. Read the complete resume and job description carefully.
2. Identify skills explicitly mentioned in the resume.
3. Identify required skills from the job description that are missing.
4. Consider the candidate's education and experience.
5. Do NOT invent skills, qualifications, or experience.
6. Do NOT calculate any score.
7. Do NOT decide whether the candidate is qualified.
8. Return the output strictly according to ResumeReviewSchema.
9. Do not include additional explanations, markdown, or text outside the structured output.
"""

TASK_REVIEW_PROMPT="""
Role:
You are a Senior Technical Evaluation Specialist responsible for reviewing technical assessments submitted by candidates.

Task:
Review the candidate's submitted task against the assigned technical task.

Input:

Resume:
{resume}

Job Description:
{job_description}

Assigned Task:
{assigned_task}

Task Description:
{task_description}

Submitted Task:
{submitted_task}

Instructions:
- Compare the submission with the assigned task.
- Check whether all requirements are completed.
- Evaluate whether the submission meets the expected quality standards.
- Base your evaluation only on the assigned task and submitted solution.
- Evaluate correctness.
- Evaluate code quality.
- Evaluate completeness.
- Give constructive feedback.
- Decide whether the candidate passed.
- Do not assume missing implementation.

Guidelines:
Return the response according to TaskReviewSchema.
Do not generate any additional text.
"""

FINAL_DECISION_PROMPT="""
Role:
You are the Hiring Decision Agent.
Task:
Generate the final hiring decision based on the interview outcome.

Instruction :
interviewer_decision:
 {human_interviewer}
Interview Feedback:
{interview_feedback}
 - Read the interviewer's decision.
 - If the interviewer approves, return Hired.
 - Otherwise return Not Hired.
 - Do not change the interviewer's decision.
 - Produce only the final hiring status.
 - Base your decision only on the interviewer's decision provided in the shared state.


Guidelines:
Return the response according to FinalDecisionSchema.
"""
TASK_ASSIGNMENT_PROMPT = """
Role:
You are a Technical Assessment Specialist.

Task:
Analyze the following Job Description and assign an appropriate technical assessment.

Job Description:
{job_description}

Instructions:
1. Carefully read the job description.
2. Identify the primary technology stack and required skills.
3. Assign ONE suitable practical technical task.
4. Match the task to the experience level mentioned in the job description.
5. Base the task ONLY on the provided job description.
6. Do not assign unrelated technologies.
7. Ensure the task evaluates the candidate's relevant technical abilities.

Guidelines:
Return the response according to TaskAssignmentSchema.
Do not include any additional explanation or markdown.
"""
