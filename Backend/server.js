const User = require("./models/user");
const bcrypt = require("bcrypt");
const express =require("express");
const cors = require("cors");
const upload = require("./middleware/upload");
const fs = require("fs/promises");
const app=express();
app.use(cors({
    origin: "http://localhost:5173"
}));
const jwt =require("jsonwebtoken");
const Job=require("./models/Job");
const protect = require("./middleware/authMiddleware");
const authorizeRoles = require("./middleware/authorizeRoles");
const path = require("path");
const Application = require("./models/Application");
app.use(express.json()); // register middleware to parse incoming json requests
// Handle resume upload errors
const uploadResume = (req, res, next) => {
    upload.single("resume")(req, res, (error) => {
        if (error) {
            return res.status(400).json({
                message: error.message
            });
        }

        next();
    });
};
require("dotenv").config({
    path: require("path").join(__dirname, ".env")
});

const connectDB = require("./config/db");
app.get("/",(req,res)=>{
    res.send("Ai SMART HIRING Backend is running!");

});

app.get("/about",(req,res)=>{
    res.send("Welcome to ai based smart hiring system .This platform is used AI to simplify recruitment ");
});
app.post("/jobs",protect,authorizeRoles("recruiter"),async(req,res)=>{
    try{
        const newJob=await Job.create({...req.body, recruiterId:req.user.userId});
        res.status(201).json({ 
            message: "Job created Successfully" ,
            job: newJob
        });
    } catch (error) {
        res.status(400).json({ 
            message: "Failed to create job",
            error: error.message
        });
    }
});

app.get("/jobs", async (req, res) => {
    try {
        const jobs = await Job.find();

        res.status(200).json({
            message: "Jobs fetched successfully",
            totalJobs: jobs.length,
            jobs: jobs
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch jobs",
            error: error.message
        });
    }
});

app.get("/jobs/:id", async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        res.status(200).json({
            message: "Job fetched successfully",
            job: job
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch job",
            error: error.message
        });
    }
});

app.put("/jobs/:id", protect, authorizeRoles("recruiter"), async (req, res) => {
    try {
        // Fields that a recruiter is allowed to update
        const allowedFields = [
            "title",
            "company",
            "salary",
            "description",
            "location",
            "requiredSkills"
        ];

        // Create an object containing only allowed fields
        const updateData = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        }

        // Reject requests containing no valid update fields
        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided for update"
            });
        }

        // Find and update only the recruiter's own job
        const updatedJob = await Job.findOneAndUpdate(
            {
                _id: req.params.id,
                recruiterId: req.user.userId
            },
            {
                $set: updateData
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedJob) {
            return res.status(404).json({
                message: "Job not found or you are not authorized to update it"
            });
        }

        res.status(200).json({
            message: "Job updated successfully",
            job: updatedJob
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to update job",
            error: error.message
        });
    }
});


app.delete("/jobs/:id", protect, authorizeRoles("recruiter"), async (req, res) => {
    try {
        // Delete only the job owned by the logged-in recruiter
        const deletedJob = await Job.findOneAndDelete({
            _id: req.params.id,
            recruiterId: req.user.userId
        });

        if (!deletedJob) {
            return res.status(404).json({
                message: "Job not found or you are not authorized to delete it"
            });
        }

        res.status(200).json({
            message: "Job deleted successfully",
            job: deletedJob
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to delete job",
            error: error.message
        });
    }
});



app.post(
    "/applications",
    protect,
    authorizeRoles("candidate"),
    uploadResume,
    async (req, res) => {
        try {
            const { jobId } = req.body;

            // 1. Validate required fields
            if (!jobId || !req.file) {
                if (req.file?.path) {
                    await fs.unlink(req.file.path).catch(() => {});
                }

                return res.status(400).json({
                    message: "Job ID and resume PDF are required"
                });
            }

            // 2. Verify PDF signature
            const fileBuffer = await fs.readFile(req.file.path);

            if (
                !fileBuffer
                    .subarray(0, 5)
                    .equals(Buffer.from("%PDF-"))
            ) {
                await fs.unlink(req.file.path).catch(() => {});

                return res.status(400).json({
                    message: "Invalid PDF file"
                });
            }

            // 3. Find job
            const job = await Job.findById(jobId);

            if (!job) {
                await fs.unlink(req.file.path).catch(() => {});

                return res.status(404).json({
                    message: "Job not found"
                });
            }

            // 4. Prevent duplicate applications
            const existingApplication = await Application.findOne({
                candidateId: req.user.userId,
                jobId: jobId
            });

            if (existingApplication) {
                await fs.unlink(req.file.path).catch(() => {});

                return res.status(409).json({
                    message: "You have already applied for this job"
                });
            }

            // 5. Save application first
            const application = await Application.create({
                candidateId: req.user.userId,
                jobId: jobId,
                resumeFileName: req.file.filename
            });

            // 6. Send PDF and job description to FastAPI
            let aiEvaluationError = null;

            try {
                const formData = new FormData();

                formData.append(
                    "resume",
                    new Blob([fileBuffer], {
                        type: "application/pdf"
                    }),
                    req.file.originalname || req.file.filename
                );

                formData.append(
                    "job_description",
                    job.description
                );

                const aiResponse = await fetch(
                    "http://127.0.0.1:8000/hiring/start-from-pdf",
                    {
                        method: "POST",
                        body: formData
                    }
                );

                const aiResult = await aiResponse.json();

                if (!aiResponse.ok) {
                    throw new Error(
                        aiResult.detail || "AI evaluation failed"
                    );
                }

                // 7. Save AI evaluation in MongoDB
                const review = aiResult.resume_review;

                if (!review) {
                    throw new Error(
                        "Resume review missing from FastAPI response"
                    );
                }

                application.aiEvaluation = {
                    resumeScore: review.resume_score ?? null,
                    candidateStatus: review.candidate_status ?? null,
                    feedback: review.feedback ?? null,
                    matchedSkills: review.matched_skills ?? [],
                    missingSkills: review.missing_skills ?? [],
                    threadId: aiResult.thread_id ?? null
                };

                await application.save();

            } catch (aiError) {
                console.error(
                    "AI evaluation error:",
                    aiError.message
                );

                aiEvaluationError = aiError.message;
            }

            // 8. Return application and AI result
            return res.status(201).json({
                message: "Application submitted successfully",
                aiEvaluationStatus: aiEvaluationError
                    ? "pending"
                    : "completed",
                aiEvaluationError: aiEvaluationError,
                application: application
            });

        } catch (error) {
            if (req.file?.path) {
                await fs.unlink(req.file.path).catch(() => {});
            }

            return res.status(500).json({
                message: "Application submission failed",
                error: error.message
            });
        }
    }
);


app.post(
    "/applications/:id/refresh-assessment",
    protect,
    authorizeRoles("candidate"),
    async (req, res) => {
        try {
            const application = await Application.findOne({
                _id: req.params.id,
                candidateId: req.user.userId
            });

            if (!application) {
                return res.status(404).json({
                    message: "Application not found"
                });
            }

            if (application.status !== "Shortlisted") {
                return res.status(403).json({
                    message: "Application must be shortlisted first."
                });
            }

            if (!application.resumeFileName) {
                return res.status(404).json({
                    message: "Resume file not found."
                });
            }

            const job = await Job.findById(application.jobId);

            if (!job) {
                return res.status(404).json({
                    message: "Job not found."
                });
            }

            const uploadDir = path.resolve(__dirname, "uploads");
            const filePath = path.resolve(
                uploadDir,
                application.resumeFileName
            );

            if (path.dirname(filePath) !== uploadDir) {
                return res.status(400).json({
                    message: "Invalid resume path."
                });
            }

            const fileBuffer = await fs.readFile(filePath);

            const formData = new FormData();

            formData.append(
                "resume",
                new Blob([fileBuffer], {
                    type: "application/pdf"
                }),
                application.resumeFileName
            );

            formData.append("job_description", job.description);

            const aiResponse = await fetch(
                "http://127.0.0.1:8000/hiring/start-from-pdf",
                {
                    method: "POST",
                    body: formData
                }
            );

            const aiResult = await aiResponse.json();

            if (!aiResponse.ok) {
                return res.status(502).json({
                    message: aiResult.detail || "AI session refresh failed."
                });
            }

            if (
                aiResult.status !== "assessment_started" ||
                !aiResult.thread_id ||
                !aiResult.assessment
            ) {
                return res.status(400).json({
                    message: "AI did not generate a pending assessment.",
                    aiResult
                });
            }

            application.aiEvaluation.threadId = aiResult.thread_id;

            application.assessment.status = "Available";
            application.assessment.currentQuestion = null;
            application.assessment.currentDifficulty = null;
            application.assessment.currentTopic = null;
            application.assessment.questionNumber = 0;
            application.assessment.answers = [];
            application.assessment.score = null;
            application.assessment.feedback = null;
            application.assessment.strengths = [];
            application.assessment.improvementAreas = [];
            application.assessment.completedAt = null;

            await application.save();

            return res.json({
                message: "Fresh assessment session created successfully.",
                assessmentStatus: application.assessment.status
            });

        } catch (error) {
            console.error("Assessment refresh error:", error);

            return res.status(500).json({
                message: "Could not refresh assessment session.",
                error: error.message
            });
        }
    }
);

app.get("/applications/my", protect, authorizeRoles("candidate"), async (req, res) => {
    try {
        const applications = await Application.find({
            candidateId: req.user.userId
        })
        .populate("jobId", "title company location salary")
        .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Your applications fetched successfully",
            totalApplications: applications.length,
            applications: applications
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch applications",
            error: error.message
        });
    }
});


app.get("/applications", protect, authorizeRoles("recruiter"), async (req, res) => {
    try {
        // Find jobs belonging to the logged-in recruiter
        const recruiterJobs = await Job.find({
            recruiterId: req.user.userId
        }).select("_id");

        // Extract their job IDs
        const jobIds = recruiterJobs.map(job => job._id);

        // Find applications only for those jobs
        const applications = await Application.find({
            jobId: { $in: jobIds }
        })
        .populate("candidateId", "name email")
        .populate("jobId", "title company location")
        .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Applications fetched successfully",
            totalApplications: applications.length,
            applications: applications
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch applications",
            error: error.message
        });
    }
});



// Candidate starts the technical assessment only after recruiter shortlisting.
app.post(
    "/applications/:id/assessment/start",
    protect,
    authorizeRoles("candidate"),
    async (req, res) => {
        try {
            const application = await Application.findOne({
                _id: req.params.id,
                candidateId: req.user.userId
            });

            if (!application) {
                return res.status(404).json({ message: "Application not found" });
            }
            if (application.status !== "Shortlisted") {
                return res.status(403).json({
                    message: "Assessment is available only after shortlisting."
                });
            }
            if (!application.aiEvaluation?.threadId) {
                return res.status(400).json({
                    message: "Assessment session is not available for this application."
                });
            }
            if (application.assessment?.status === "Completed") {
                return res.status(409).json({ message: "Assessment already completed." });
            }

            const aiResponse = await fetch(
                `http://127.0.0.1:8000/hiring/assessment/current?thread_id=${encodeURIComponent(application.aiEvaluation.threadId)}`
            );
            const aiData = await aiResponse.json();
            if (!aiResponse.ok) {
                return res.status(502).json({
                    message: aiData.detail || "Could not load assessment question."
                });
            }

            application.assessment.status = "In Progress";
            application.assessment.currentQuestion = aiData.assessment.question;
            application.assessment.currentDifficulty = aiData.assessment.difficulty;
            application.assessment.currentTopic = aiData.assessment.topic;
            application.assessment.questionNumber = aiData.assessment.question_number;
            application.assessment.totalQuestions = aiData.assessment.total_questions || 3;
            await application.save();

            res.json({
                message: "Assessment started",
                assessment: application.assessment
            });
        } catch (error) {
            res.status(500).json({ message: "Could not start assessment", error: error.message });
        }
    }
);


// Candidate submits one answer; AI evaluates it and returns the next question.
app.post(
    "/applications/:id/assessment/answer",
    protect,
    authorizeRoles("candidate"),
    async (req, res) => {
        try {
            const { answer } = req.body;
            if (!answer || !answer.trim()) {
                return res.status(400).json({ message: "Please enter your answer." });
            }

            const application = await Application.findOne({
                _id: req.params.id,
                candidateId: req.user.userId
            });

            if (!application) {
                return res.status(404).json({ message: "Application not found" });
            }
            if (application.status !== "Shortlisted" ||
                application.assessment?.status !== "In Progress") {
                return res.status(403).json({ message: "Assessment is not active." });
            }

            const aiResponse = await fetch("http://127.0.0.1:8000/hiring/assessment/answer", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    thread_id: application.aiEvaluation.threadId,
                    assessment_answer: answer.trim()
                })
            });
            const aiData = await aiResponse.json();
            if (!aiResponse.ok) {
                return res.status(502).json({
                    message: aiData.detail || "AI could not evaluate this answer."
                });
            }

            application.assessment.answers = aiData.answers || [];
            application.assessment.score = aiData.assessment_score ?? null;
            application.assessment.feedback = aiData.assessment_feedback || null;
            application.assessment.strengths = aiData.assessment_strengths || [];
            application.assessment.improvementAreas = aiData.assessment_improvement_areas || [];

            if (aiData.status === "assessment_completed") {
                application.assessment.status = "Completed";
                application.assessment.completedAt = new Date();
                application.assessment.currentQuestion = null;
            } else {
                application.assessment.status = "In Progress";
                application.assessment.currentQuestion = aiData.assessment?.question || null;
                application.assessment.currentDifficulty = aiData.assessment?.difficulty || null;
                application.assessment.currentTopic = aiData.assessment?.topic || null;
                application.assessment.questionNumber = aiData.assessment?.question_number || application.assessment.questionNumber;
            }

            await application.save();
            res.json({
                message: aiData.status === "assessment_completed"
                    ? "Assessment completed successfully."
                    : "Answer evaluated successfully.",
                assessment: application.assessment
            });
        } catch (error) {
            res.status(500).json({ message: "Assessment submission failed", error: error.message });
        }
    }
);

app.get(
    "/applications/:id/resume",
    protect,
    authorizeRoles("recruiter"),
    async (req, res) => {
        try {
            // Find the application
            const application = await Application.findById(req.params.id);

            if (!application) {
                return res.status(404).json({
                    message: "Application not found"
                });
            }

            // Check whether an uploaded PDF exists
            if (!application.resumeFileName) {
                return res.status(404).json({
                    message: "No uploaded PDF resume found"
                });
            }

            // Verify that this recruiter owns the job
            const job = await Job.findOne({     //This ensures that the logged-in recruiter owns the job associated with the application before the PDF is sent.
                _id: application.jobId,
                recruiterId: req.user.userId
            });

            if (!job) {
                return res.status(403).json({
                    message: "You are not authorized to download this resume"
                });
            }

            // Construct a safe file path
            const uploadDir = path.resolve(__dirname, "uploads");
            const filePath = path.resolve(
                uploadDir,
                application.resumeFileName
            );

            // Prevent path traversal
            if (path.dirname(filePath) !== uploadDir) {
                return res.status(400).json({
                    message: "Invalid resume file path"
                });
            }

            // Check whether the PDF exists
            try {
                await fs.access(filePath);
            } catch {
                return res.status(404).json({
                    message: "Resume file not found"
                });
            }

            // Send the PDF as a download
            res.download(
                filePath,
                application.resumeFileName,
                (error) => {
                    if (error && !res.headersSent) {
                        res.status(500).json({
                            message: "Failed to download resume"
                        });
                    }
                }
            );

        } catch (error) {
            res.status(500).json({
                message: "Resume download failed",
                error: error.message
            });
        }
    }
);


app.patch("/applications/:id/status", protect, authorizeRoles("recruiter"), async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Under Review",
            "Shortlisted",
            "Rejected",
            "Selected"
        ];

        // Validate application status
        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid application status"
            });
        }

        // Find the application
        const application = await Application.findById(req.params.id);

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        // Verify that the job belongs to this recruiter
        const job = await Job.findOne({
            _id: application.jobId,
            recruiterId: req.user.userId
        });

        if (!job) {
            return res.status(403).json({
                message: "You are not authorized to update this application"
            });
        }

        // Update application status and unlock assessment after shortlisting
        application.status = status;
        if (status === "Shortlisted" && application.assessment.status !== "Completed") {
            application.assessment.status = "Available";
        } else if (status !== "Shortlisted" &&
                   application.assessment.status !== "Completed" &&
                   application.assessment.status !== "In Progress") {
            application.assessment.status = "Locked";
        }
        await application.save();

        // Fetch updated details
        const updatedApplication = await Application.findById(application._id)
            .populate("candidateId", "name email")
            .populate("jobId", "title company");

        res.status(200).json({
            message: "Application status updated successfully",
            application: updatedApplication
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to update application status",
            error: error.message
        });
    }
});



app.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validate required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required"
            });
        }

        // Check whether email is already registered
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Public registration always creates a candidate
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "candidate"
        });

        res.status(201).json({
            message: "Candidate registered successfully",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        res.status(400).json({
            message: "Registration failed",
            error: error.message
        });
    }
});

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user by email
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Compare entered password with stored hash
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                userId: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.status(200).json({
            message: "Login successful",
            token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
});


app.get("/profile", protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select("-password");//.select("-password") excludes the password field from the MongoDB query result.

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Profile fetched successfully",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch profile",
            error: error.message
        });
    }
});
const startServer = async () => {
    try {
        await connectDB();

        app.listen(process.env.PORT || 5000, () => {
            console.log(`Server running on port ${process.env.PORT || 5000}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
    }
};

startServer();

