---
sidebar_position: 50
title: Assessments & Evaluation
description: Quizzes, projects, and grading criteria for the Physical AI & Humanoid Robotics course
---

# Assessments & Evaluation

<div style={{backgroundColor: '#0B202B', padding: '2rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

## How You'll Be Evaluated

This course uses a multi-faceted assessment approach combining knowledge checks, hands-on projects, and a comprehensive capstone. Your final grade reflects both theoretical understanding and practical implementation skills.

</div>

## 📊 Grading Breakdown

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

| Component | Weight | Description |
|-----------|--------|-------------|
| **Weekly Quizzes** | 20% | 12 quizzes (drop lowest 2) |
| **Module Projects** | 40% | 4 hands-on projects (10% each) |
| **Capstone Project** | 35% | Final integrated system |
| **Participation** | 5% | Forum engagement, peer reviews |

**Grading Scale:**
- A: 90-100%
- B: 80-89%
- C: 70-79%
- D: 60-69%
- F: &lt;60%

</div>

## 📝 Weekly Quizzes

### Format
- **Duration:** 30 minutes
- **Questions:** 10 multiple choice + 5 short answer
- **Attempts:** 2 attempts (highest score counts)
- **Open book:** Yes (encourage referencing course materials)

### Sample Quiz: Module 1, Week 1

<details>
<summary>Click to view sample questions</summary>

**Multiple Choice:**

1. What is the primary advantage of ROS 2 over ROS 1?
   - a) Better Python support
   - b) Decentralized DDS middleware (no roscore required)
   - c) Faster message passing
   - d) More packages available

   **Answer: b**

2. Which QoS policy ensures all messages are delivered, even if slower?
   - a) Best Effort
   - b) Volatile
   - c) Reliable
   - d) Transient Local

   **Answer: c**

**Short Answer:**

3. Explain the difference between a topic and a service in ROS 2. (2-3 sentences)

   **Sample Answer:** Topics provide asynchronous, one-way communication for continuous data streams (pub/sub pattern). Services provide synchronous, two-way communication for request/reply interactions. Use topics for sensor data, services for queries that need immediate responses.

4. Write the command to echo messages from the `/camera/image_raw` topic.

   **Answer:** `ros2 topic echo /camera/image_raw`

</details>

### Quiz Schedule

```mermaid
gantt
    title Quiz Timeline
    dateFormat  YYYY-MM-DD
    section Module 1
    Week 1 Quiz    :2025-01-10, 1d
    Week 2 Quiz    :2025-01-17, 1d
    Week 3 Quiz    :2025-01-24, 1d
    section Module 2
    Week 4 Quiz    :2025-01-31, 1d
    Week 5 Quiz    :2025-02-07, 1d
    Week 6 Quiz    :2025-02-14, 1d
```

## 🛠️ Module Projects (40%)

### Module 1 Project: Multi-Sensor Fusion System (10%)

**Due:** End of Week 3

**Requirements:**
- Implement camera and LiDAR publishers with appropriate QoS
- Create fusion node subscribing to both sensors
- Provide robot state service
- Implement calibration action with feedback
- Launch entire system with one command

**Grading Rubric:**

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

| Criterion | Points | Description |
|-----------|--------|-------------|
| **Functionality** | 40 | All nodes run without errors, correct communication |
| **QoS Configuration** | 15 | Appropriate QoS for each topic type |
| **Custom Messages** | 15 | Properly defined and compiled |
| **Launch Files** | 15 | Clean organization, parameters configurable |
| **Code Quality** | 10 | Documentation, style, modularity |
| **Documentation** | 5 | README with setup/run instructions |

</div>

**Submission Format:**
```
module1_project/
├── README.md
├── src/
│   ├── my_robot_interfaces/
│   ├── my_robot_sensors/
│   └── my_robot_control/
├── launch/
│   └── fusion_system.launch.py
└── demo_video.mp4 (optional, extra credit)
```

### Module 2 Project: Warehouse Navigation Simulation (10%)

**Due:** End of Week 6

**Requirements:**
- Custom Gazebo world with obstacles
- Mobile robot URDF with LiDAR and camera
- ROS 2 Nav2 integration
- Unity visualization (bonus)
- Path planning demonstration

**Key Deliverables:**
1. Gazebo world SDF file
2. Robot URDF/Xacro model
3. Launch files for complete system
4. Navigation demo video (robot avoiding obstacles)
5. Performance metrics (time to goal, collisions)

### Module 3 Project: Isaac Sim Manipulation (10%)

**Due:** End of Week 9

**Requirements:**
- Isaac Sim environment with robot arm
- Synthetic dataset generation (1000+ images)
- Object detection pipeline
- Pick-and-place task execution
- Digital twin synchronization

### Module 4 Project: VLA-Controlled Robot (10%)

**Due:** End of Week 12

**Requirements:**
- Fine-tuned VLA model on custom dataset
- Language-conditioned robot control
- Vision-based manipulation
- Deployment to simulated or physical robot
- Performance evaluation report

## 🏆 Capstone Project (35%)

### Overview

The capstone integrates all four modules into a **complete autonomous mobile manipulator system**. You'll build a robot capable of understanding natural language commands, navigating environments, and manipulating objects.

**Timeline:** Weeks 10-13 (concurrent with Module 4)

### Project Options

**Option A: Home Assistant Robot**
- Navigate to requested locations ("Go to the kitchen")
- Find and grasp objects ("Pick up the red cup")
- Return to user and report status

**Option B: Warehouse Automation**
- Inventory scanning with vision
- Pick items based on manifest
- Transport to shipping zone
- Multi-robot coordination

**Option C: Custom Proposal**
- Must incorporate all 4 modules
- Requires instructor approval by Week 9
- 1-page proposal outlining objectives

### Grading Rubric (35 points)

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

| Criterion | Points | Description |
|-----------|--------|-------------|
| **ROS 2 Integration** | 6 | Multi-node system, proper communication patterns |
| **Simulation Quality** | 5 | Realistic environment, sensor accuracy |
| **NVIDIA Isaac Usage** | 5 | GPU acceleration, synthetic data generation |
| **VLA Implementation** | 8 | Language understanding, vision-action mapping |
| **System Integration** | 6 | All modules work together seamlessly |
| **Innovation** | 3 | Novel features, creative solutions |
| **Documentation** | 2 | Code comments, README, architecture diagram |

</div>

### Deliverables

**Code Repository:**
```
capstone_project/
├── README.md (setup instructions, demo video link)
├── docs/
│   ├── architecture.md
│   ├── design_decisions.md
│   └── performance_metrics.md
├── src/
│   ├── ros2_workspace/
│   ├── isaac_sim_assets/
│   └── vla_models/
├── launch/
│   └── full_system.launch.py
└── data/
    ├── datasets/
    └── results/
```

**Presentation (10 minutes):**
- Problem statement
- System architecture diagram
- Live demo or video
- Challenges and solutions
- Performance results

**Final Report (5-10 pages):**
- Abstract
- Introduction and motivation
- Technical approach for each module
- Results and evaluation
- Future work
- References

## 💯 Extra Credit Opportunities (+10% max)

### Research Paper Review (5%)
- Choose recent robotics paper (2023-2025)
- 3-page summary and critical analysis
- Relate to course concepts

### Open Source Contribution (5%)
- Contribute to ROS 2, Gazebo, or Isaac projects
- Document PR and acceptance

### Competition Participation (5%)
- Compete in virtual robotics challenge
- Submit results and lessons learned

### Tutorial Creation (3%)
- Create video tutorial for challenging topic
- Must be approved and used by future students

## 📅 Assessment Calendar

```mermaid
gantt
    title 13-Week Assessment Timeline
    dateFormat  YYYY-MM-DD
    section Quizzes
    Weekly Quizzes (12)    :2025-01-03, 91d
    section Module Projects
    Module 1 Project       :crit, 2025-01-24, 7d
    Module 2 Project       :crit, 2025-02-14, 7d
    Module 3 Project       :crit, 2025-03-07, 7d
    Module 4 Project       :crit, 2025-03-28, 7d
    section Capstone
    Capstone Proposal      :milestone, 2025-03-07, 0d
    Capstone Submission    :crit, 2025-04-04, 7d
    Final Presentations    :milestone, 2025-04-11, 2d
```

## 🎓 Academic Integrity

### Collaboration Policy

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

**Allowed:**
- Discussing concepts and approaches with peers
- Debugging help from forums (Stack Overflow, ROS Answers)
- Using course materials and official documentation
- AI assistants (ChatGPT, GitHub Copilot) for syntax help

**Not Allowed:**
- Copying code from classmates
- Sharing complete solutions before deadlines
- Using project code from previous semesters
- Having AI write entire implementations

**Rule of Thumb:** If you can't explain the code line-by-line, you didn't write it.

</div>

### Plagiarism Detection

- All code submissions run through similarity checkers
- Unusual similarity triggers manual review
- First offense: Warning + required resubmission
- Second offense: Zero on assignment
- Third offense: Course failure

## 🆘 Getting Help

### Office Hours
- Instructor: Tuesdays 2-4 PM (virtual)
- TAs: Weekdays 5-7 PM (rotating schedule)

### Discussion Forum
- Post questions early (24-hour response guarantee)
- Search before asking (likely already answered)
- Help peers for participation credit

### Extension Policy
- One 48-hour extension per student (no questions asked)
- Additional extensions require documentation (illness, emergency)
- Capstone has no extensions (industry simulation)

## 📊 Sample Grade Calculation

**Student Example:**

| Component | Weight | Score | Weighted |
|-----------|--------|-------|----------|
| Quizzes (10/12) | 20% | 85% | 17.0% |
| Module 1 Project | 10% | 92% | 9.2% |
| Module 2 Project | 10% | 88% | 8.8% |
| Module 3 Project | 10% | 90% | 9.0% |
| Module 4 Project | 10% | 85% | 8.5% |
| Capstone | 35% | 91% | 31.85% |
| Participation | 5% | 100% | 5.0% |
| **Total** | **100%** | | **89.35% (B+)** |

## 🏅 Certificate of Completion

Students achieving 70% or higher receive:
- Digital certificate (PDF)
- LinkedIn-shareable credential
- GitHub badge for portfolio

**Honor Roll (90%+):**
- Featured on course website
- Letter of recommendation (upon request)
- Priority access to advanced courses

---

<div style={{textAlign: 'center', marginTop: '2rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '1px solid #6DDAF1'}}>

**Questions about grading?**

Email: course-staff@example.com

**Academic integrity concerns?**

Anonymous form: [Submit Report]

</div>
