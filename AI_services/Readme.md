# 🤖 Multi-Agent AI Hiring System

An AI-powered Hiring System built using **LangGraph** and **LangChain** that automates the candidate screening process. The system evaluates resumes against a Job Description, assigns a technical assessment, reviews the submitted solution, conducts a human interview, and makes the final hiring decision.

📌 Features

- Resume Parsing (.pdf / .txt)
- Job Description Parsing (.pdf / .txt)
- AI Resume Screening
- Dynamic Technical Task Assignment
- Candidate Task Submission
- AI Code Review
- Human Interview Stage
- Final Hiring Decision
- Multiple Resume Evaluation
- Structured Outputs using Pydantic
- Modular LangGraph Workflow

🛠 Tech Stack

- Python
- LangGraph
- LangChain
- Groq LLM
- Pydantic
- PyPDF2
- dotenv

📂 Project Structure

Multi_Agent_System/
│   .env
│   .gitignore
│   app.py
│   config.py
│   Readme.md
│   requirement.txt
│   
├───graph
│   │   graph_builder.py
│   │   routing.py
│   │   
│   └───__pycache__
│           graph_builder.cpython-311.pyc
│           graph_builder.cpython-313.pyc
│           routing.cpython-313.pyc
│           
├───models
│   │   schema.py
│   │   state.py
│   │   
│   └───__pycache__
│           schema.cpython-313.pyc
│           state.cpython-313.pyc
│           
├───Nodes
│   │   final_decision.py
│   │   interview.py
│   │   resume_review.py
│   │   submit_task.py
│   │   task_assignment.py
│   │   task_review.py
│   │   
│   └───__pycache__
│           final_decision.cpython-313.pyc
│           interview.cpython-313.pyc
│           resume_review.cpython-313.pyc
│           submit_task.cpython-313.pyc
│           task_assignment.cpython-313.pyc
│           task_review.cpython-313.pyc
│           
├───prompts
│   │   Agent_prompt.py
│   │   
│   └───__pycache__
│           Agent_prompt.cpython-313.pyc
│           
├───services
│   │   file_loader.py
│   │   llm_services.py
│   │   
│   └───__pycache__
│           file_loader.cpython-313.pyc
│           llm_services.cpython-313.pyc
│           
└───__pycache__
        config.cpython-313.pyc



🔄 Workflow

Resume
      │
      ▼
Resume Screening Agent
      │
      ▼
Qualified?
      │
      ├── No ─────────► Reject
      │
      ▼
Task Assignment Agent
      │
      ▼
Candidate Submits Solution
      │
      ▼
Task Review Agent
      │
      ▼
Task Passed?
      │
      ├── No ─────────► Reject
      │
      ▼
Human Interview
      │
      ▼
Final Decision
      │
      ▼
Hired / Not Hired
        
🤖 AI Agents

## 1. Resume Screening Agent

- Reads Resume
- Reads Job Description
- Calculates Resume Score
- Determines Candidate Qualification

---

## 2. Task Assignment Agent

- Analyses Job Description
- Identifies Required Skills
- Generates Technical Assessment

---

## 3. Task Review Agent

- Reviews Candidate Submission
- Checks Completeness
- Calculates Review Score
- Generates Feedback

---

## 4. Human Interview Agent

Collects:

- Interview Decision
- Interview Feedback

---

## 5. Final Decision Agent

Uses:

- Resume Evaluation
- Technical Assessment
- Interview Result

Returns:

- Hired
- Not Hired

       Routing Logic


# 📂 Purpose of Each Folder and File

## app.py

This is the main file of the project.

It starts the complete hiring workflow. It takes resume and job description paths from the user, creates the LangGraph workflow, handles human input during interrupts, and finally prints the result for each candidate.

---

## graph/

This folder contains the LangGraph workflow.

### graph_builder.py

This file creates the complete workflow by adding all AI agents (nodes) and connecting them together. It also defines the routing between different stages of the hiring process.

---

## Nodes/

This folder contains all AI agents. Each agent performs one specific task.

### resume_screening.py

This agent compares the candidate's resume with the Job Description.

It calculates:

- Resume Score
- Candidate Status (Qualified / Not Qualified)
- Resume Feedback

---

### task_assignment.py

This agent reads the Job Description and creates a technical task based on the required skills.

For example:

- Flask API
- Java CRUD Project
- React Application

The task changes according to the Job Description.

---

### submit_task.py

This agent pauses the workflow and waits for the candidate to submit the completed task.

It uses LangGraph's `interrupt()` feature.

---

### task_review.py

This agent reviews the submitted solution.

It checks whether the task is completed properly and gives:

- Review Score
- Review Feedback
- Task Passed (True/False)

---

### interview.py

This agent represents the Human Interview stage.

It asks the interviewer for:

- Interview Decision
- Interview Feedback

The workflow continues after the interviewer provides the input.

---

### final_decision.py

This is the last agent of the workflow.

It uses the interview result, task review result, and candidate status to decide whether the candidate should be hired or not.

---

## prompts/

This folder contains all prompts used by the AI agents.

### Agent_prompt.py

This file stores prompts for every AI agent.

Keeping prompts in a separate file makes them easier to update without changing the agent code.

---

## models/

This folder contains all state and schema files.

### state.py

This file stores the shared workflow state.

Every agent reads information from this state and updates it with new values.

Example:

- Resume
- Resume Score
- Assigned Task
- Review Score
- Final Status

---

### schema.py

This file contains all Pydantic schemas.

These schemas help the LLM return responses in a fixed format, making the workflow more reliable.

---

## services/

This folder contains helper functions used by different agents.

### llm_services.py

This file creates the LLM object.

Instead of creating the LLM in every agent, all agents use this common service.

---

### file_loader.py

This file loads Resume and Job Description files.

It supports both:

- PDF
- TXT

---

## requirements.txt

This file contains all Python libraries used in the project.

Anyone can install all required packages by running:

```bash
pip install -r requirements.txt
```

---

## README.md

This file explains the project.

It includes:

- Project overview
- Installation steps
- Workflow
- Features
- Folder structure
- Purpose of each file

 ## 🔀 Conditional Routing

The workflow uses LangGraph's conditional routing to decide the next step based on the current state.

### Resume Screening

If the candidate is qualified:

Resume Screening
      │
      ▼
Task Assignment

Otherwise:

Resume Screening
      │
      ▼
Rejected

### Task Review

If the submitted task passes the review:

Task Review
      │
      ▼
Human Interview

Otherwise:

Task Review
      │
      ▼
Rejected

This routing ensures that only eligible candidates continue through the hiring process.



## 💾 Persistence

The project uses LangGraph's checkpointing mechanism to persist the workflow state between interruptions.

Persistence allows the graph to:

- Save the current workflow state
- Resume execution after user input
- Maintain candidate information throughout the hiring process

A unique thread_id is used for each workflow execution, enabling LangGraph to restore the correct state whenever the workflow resumes.

## 👤 Human-in-the-Loop (HITL)

The system incorporates Human-in-the-Loop (HITL) interactions using LangGraph's `interrupt()` functionality.

Two human interaction stages are included:

### Technical Task Submission

The workflow pauses and waits for the candidate to submit the completed technical task.

### Human Interview

After the technical review, the workflow pauses again for the interviewer to provide:

- Interview Decision (Yes/No)
- Interview Feedback

Once the required input is received, the workflow resumes from the same checkpoint.

## 📌 State Management

The workflow maintains a shared state using a TypedDict (`AgentState`).

The state stores information such as:

- Resume
- Job Description
- Resume Score
- Candidate Status
- Assigned Task
- Submitted Task
- Review Score
- Interview Decision
- Final Status

Each agent reads the required information from the state and updates only the fields relevant to its responsibility.

## MERMAID
flowchart TD

    A[User Uploads Resume(s) + Job Description]
    
    A --> B[Resume Review Agent]

    B --> C{Candidate Qualified?}

    C -->|No| D[Reject Candidate]
    D --> END1[END]

    C -->|Yes| E[Task Assignment Agent]

    E --> F[Generate Technical Task]

    F --> G[HITL Interrupt<br/>Candidate Submits Task Solution]

    G --> H[Task Review Agent]

    H --> I{Task Passed?}

    I -->|No| J[Final Decision Agent]
    
    I -->|Yes| K[Interview Agent]

    K --> L[HITL Interrupt<br/>Human Interview Evaluation]

    L --> J

    J --> M[Generate Final Hiring Decision]

    M --> END2[END]\



##  DRIVE VIDEO LINK
   https://drive.google.com/file/d/1r5-ZsO_3OPx9GzUG6mGa0c4YtS3T8Hu8/view?usp=drive_link 