from graph.graph_builder import GraphBuilder
from services.file_loader import load_file
from langgraph.types import Command


def main():

    # -----------------------------
    # Build Graph
    # -----------------------------
    builder = GraphBuilder()
    graph = builder.build_graph()

    # -----------------------------
    # Input
    # -----------------------------
    resume_paths = []

    num_resumes = int(input("Enter number of resumes: "))

    for i in range(num_resumes):
        path = input(f"Enter Resume {i+1} path: ").strip().strip('"')
        resume_paths.append(path)

    jd_path = input("Enter Job Description (.txt/.pdf) file path: ").strip().strip('"')

    job_description = load_file(jd_path)

    # ====================================================
    # Process Each Resume
    # ====================================================

    for index, resume_path in enumerate(resume_paths, start=1):

        print("\n" + "=" * 60)
        print(f"Processing Resume {index}")
        print("=" * 60)

        resume = load_file(resume_path)

        state = {
            "resume": resume,
            "job_description": job_description
        }

        config = {
            "configurable": {
                "thread_id": f"candidate_{index}"
            }
        }

        print("=" * 50)
        print("Starting AI Hiring Workflow...")
        print("=" * 50)

        result = graph.invoke(
            state,
            config=config
        )

        # ----------------------------------------
        # Handle Interrupts
        # ----------------------------------------

        while "__interrupt__" in result:

            interrupt_data = result["__interrupt__"][0].value

            # ====================================
            # Technical Task Submission
            # ====================================

            if "submitted_task" in interrupt_data["required_fields"]:

                print("\n" + "=" * 50)
                print("ASSIGNED TASK")
                print("=" * 50)

                print(f"Task: {interrupt_data['task']}\n")
                print(f"Description:\n{interrupt_data['description']}")

                print("\n" + "=" * 50)
                print("TECHNICAL TASK SUBMISSION")
                print("=" * 50)

                print(interrupt_data["message"])

                print("\nPaste your solution below.")
                print("Type END on a new line when finished.\n")

                while True:

                    lines = []

                    while True:

                        line = input()

                        if line.strip().upper() == "END":
                            break

                        lines.append(line)

                    submitted_task = "\n".join(lines).strip()

                    if submitted_task:
                        break

                    print("\nTask submission cannot be empty.")
                    print("Please paste your solution again.\n")

                result = graph.invoke(
                    Command(
                        resume={
                            "submitted_task": submitted_task
                        }
                    ),
                    config=config
                )

            # ====================================
            # Human Interview
            # ====================================

            elif "decision" in interrupt_data["required_fields"]:

                print("\n" + "=" * 50)
                print("HUMAN INTERVIEW")
                print("=" * 50)

                print(interrupt_data["message"])

                while True:

                    decision = input(
                        "Interview Decision (Yes/No): "
                    ).strip().capitalize()

                    if decision in ["Yes", "No"]:
                        break

                    print("Please enter only Yes or No.")

                feedback = input(
                    "Interview Feedback: "
                ).strip()

                result = graph.invoke(
                    Command(
                        resume={
                            "decision": decision,
                            "feedback": feedback
                        }
                    ),
                    config=config
                )

        # ----------------------------------------
        # Final Output
        # ----------------------------------------

        print("\n" + "=" * 50)
        print(f"FINAL RESULT - Resume {index}")
        print("=" * 50)

        fields = [
            "candidate_status",
            "resume_score",
            "feedback",
            "assigned_task",
            "task_description",
            "review_score",
            "review_feedback",
            "human_interviewer",
            "interview_feedback",
            "final_status"
        ]

        for field in fields:
            if field in result:
                print(f"{field}: {result[field]}")

        print("\n")


if __name__ == "__main__":
    main()
