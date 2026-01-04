---
sidebar_position: 52
title: Capstone Project
description: Build an autonomous mobile manipulator integrating ROS 2, simulation, Isaac, and VLA technologies
---

# Capstone Project: Autonomous Mobile Manipulator

<div style={{backgroundColor: '#0B202B', padding: '2rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

## The Ultimate Challenge

Build a complete autonomous system that understands natural language, navigates complex environments, and manipulates objects. This project integrates everything you've learned across all four modules into a portfolio-worthy demonstration of Physical AI mastery.

</div>

## 🎯 Project Overview

### Objective

Create an **intelligent mobile manipulator** capable of:

1. **Understanding** natural language commands (VLA)
2. **Perceiving** its environment (cameras, LiDAR, depth sensors)
3. **Planning** collision-free paths (ROS 2 Nav2)
4. **Manipulating** objects (robot arm with vision guidance)
5. **Learning** from demonstrations (optional: imitation learning)

### Timeline

```mermaid
gantt
    title Capstone Timeline (Weeks 10-13)
    dateFormat  YYYY-MM-DD
    section Planning
    Proposal Submission      :milestone, 2025-03-07, 0d
    Architecture Design      :2025-03-07, 7d
    section Development
    Module Integration       :2025-03-14, 14d
    Testing & Debugging      :2025-03-21, 10d
    section Delivery
    Code Freeze             :milestone, 2025-04-01, 0d
    Documentation Complete  :2025-04-01, 4d
    Final Submission        :milestone, 2025-04-04, 0d
    Presentations           :2025-04-11, 2d
```

## 📋 Project Options

### Option A: Home Assistant Robot

**Scenario:** Robot helps with household tasks

**Tasks:**
- "Go to the kitchen and bring me a water bottle"
- "Find my keys and show me where they are"
- "Put the red blocks in the box on the shelf"

**Required Components:**
```mermaid
graph TB
    A[Language Input<br/>VLA Model] --> B[Task Planning<br/>BehaviorTree]
    B --> C[Navigation<br/>Nav2 Stack]
    B --> D[Manipulation<br/>MoveIt2]

    E[Vision<br/>Object Detection] --> D
    F[LiDAR<br/>Obstacle Avoidance] --> C

    C --> G[Mobile Base]
    D --> H[Robot Arm]

    style A fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style B fill:#6DDAF1,stroke:#0B202B,color:#0B202B
```

**Environment:**
- Simulated house (Gazebo or Isaac Sim)
- 3-4 rooms with furniture
- 10+ objects to manipulate
- Dynamic obstacles (optional: people)

**Deliverables:**
1. Natural language command parser
2. Object detection pipeline (YOLO or RT-DETR)
3. Grasp planning for diverse objects
4. Navigation in cluttered environments
5. Task execution reporting

---

### Option B: Warehouse Automation

**Scenario:** Robot fulfills orders in distribution center

**Tasks:**
- "Pick items from manifest: 2x blue box, 1x red cylinder"
- "Transport items to shipping zone B"
- "Return to charging station when battery &lt;20%"

**Required Components:**
```mermaid
graph TB
    A[Order Management<br/>Task Queue] --> B[Inventory Localization<br/>Object Detection]
    B --> C[Pick Planning<br/>MoveIt2]
    C --> D[Transport<br/>Nav2]
    D --> E[Multi-Robot Coordination]

    F[QR Code Scanner] --> B
    G[Depth Camera] --> C

    style A fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style E fill:#6DDAF1,stroke:#0B202B,color:#0B202B
```

**Environment:**
- Warehouse with shelving units
- Conveyor belt (simulated)
- Multiple robots (bonus: 2-3 robots)
- Charging stations

**Deliverables:**
1. Inventory tracking system
2. Multi-item grasp sequences
3. Path optimization for efficiency
4. Fleet management (if multi-robot)
5. Performance metrics (items/hour)

---

### Option C: Custom Proposal

**Requirements:**
- Must integrate all 4 modules
- Clear problem statement and motivation
- Feasible within 4-week timeline
- Novel contribution (not just tutorial copy)

**Approval Process:**
1. Submit 1-page proposal by Week 9
2. Includes: title, motivation, technical approach, expected outcomes
3. Instructor feedback within 3 days
4. Revisions due within 1 week

**Example Custom Projects:**
- Agricultural robot for harvesting
- Medical assistant for hospital logistics
- Restaurant service robot
- Industrial inspection drone

## 🏗️ Technical Requirements

### Module Integration Checklist

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

**Module 1: ROS 2 Fundamentals (6 points)**
- [ ] Multi-node system (minimum 5 nodes)
- [ ] Custom messages/services/actions
- [ ] Proper QoS configuration
- [ ] Launch files for entire system
- [ ] TF tree with all coordinate frames
- [ ] Parameter-based configuration

**Module 2: Simulation (5 points)**
- [ ] Complete environment in Gazebo or Isaac Sim
- [ ] Accurate robot URDF/USD model
- [ ] Sensor simulation (camera, LiDAR, depth)
- [ ] Physics validation (realistic friction, inertia)
- [ ] Visualization in RViz2 or Omniverse

**Module 3: NVIDIA Isaac (5 points)**
- [ ] Isaac Sim or Isaac ROS integration
- [ ] Synthetic dataset generation (1000+ images)
- [ ] GPU-accelerated perception
- [ ] Object pose estimation
- [ ] Isaac SDK components (if applicable)

**Module 4: VLA Integration (8 points)**
- [ ] Language-conditioned task execution
- [ ] Vision-based manipulation
- [ ] Fine-tuned VLA model (or adapted pre-trained)
- [ ] Action generation from language+vision
- [ ] Evaluation on 10+ test commands

</div>

### System Architecture

Your final system should follow this high-level architecture:

```mermaid
graph TB
    subgraph "User Interface"
        A[Language Input<br/>Text or Speech]
    end

    subgraph "Cognitive Layer"
        B[VLA Model<br/>RT-1/RT-2 or Custom]
        C[Task Planner<br/>BehaviorTree/FSM]
    end

    subgraph "Perception Layer"
        D[Object Detection<br/>YOLO/DINO]
        E[Pose Estimation<br/>FoundationPose]
        F[SLAM<br/>Nav2 Costmaps]
    end

    subgraph "Control Layer"
        G[Navigation<br/>Nav2 Stack]
        H[Manipulation<br/>MoveIt2]
        I[Low-Level Control<br/>Joint Controllers]
    end

    subgraph "Simulation/Hardware"
        J[Isaac Sim / Gazebo]
        K[Physical Robot<br/>Optional]
    end

    A --> B
    B --> C
    C --> D
    C --> F
    D --> H
    E --> H
    F --> G
    G --> I
    H --> I
    I --> J
    I -.Optional.-> K

    style B fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style C fill:#6DDAF1,stroke:#0B202B,color:#0B202B
```

## 📊 Evaluation Criteria (35 points)

### Functionality (24 points)

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

| Criterion | Points | Description |
|-----------|--------|-------------|
| **ROS 2 Integration** | 6 | Proper node communication, no crashes |
| **Simulation Quality** | 5 | Realistic environment, stable physics |
| **Isaac Integration** | 5 | GPU acceleration, synthetic data |
| **VLA Implementation** | 8 | Language understanding, action execution |

**Testing Rubric:**
- 5 test commands × 1.6 points each
- Each command evaluated on:
  - Language understanding (40%)
  - Task completion (40%)
  - Execution time (20%)

</div>

### Innovation (3 points)

**Extra points for:**
- Novel approach to known problem
- Creative use of technologies
- Advanced features (multi-modal input, active learning)

### Documentation (2 points)

**Code Quality:**
- Inline comments explaining complex logic
- README with setup instructions
- API documentation for custom packages

**Architecture Documentation:**
- System diagram (like above)
- Data flow diagram
- Component interaction description

## 📦 Deliverables

### 1. Code Repository

**GitHub structure:**
```
capstone-<your-name>/
├── README.md (with demo video embed)
├── docs/
│   ├── SETUP.md (installation guide)
│   ├── ARCHITECTURE.md (system design)
│   ├── API.md (interface documentation)
│   └── RESULTS.md (performance metrics)
├── src/
│   ├── ros2_workspace/
│   │   ├── robot_bringup/
│   │   ├── robot_perception/
│   │   ├── robot_manipulation/
│   │   ├── robot_navigation/
│   │   └── robot_vla/
│   ├── isaac_sim_assets/ (if using Isaac)
│   ├── vla_models/ (weights, configs)
│   └── datasets/ (sample data)
├── launch/
│   ├── full_system.launch.py
│   ├── simulation.launch.py
│   └── hardware.launch.py (if applicable)
├── tests/
│   ├── test_perception.py
│   ├── test_manipulation.py
│   └── integration_test.py
├── requirements.txt (Python deps)
└── LICENSE
```

**Required Files:**
- `README.md` with badges (build status, license)
- `SETUP.md` with step-by-step installation
- `ARCHITECTURE.md` with diagrams
- All source code with docstrings

### 2. Demo Video (5-10 minutes)

**Content:**
- Problem statement (1 min)
- System architecture overview (2 min)
- Live demo of 3-5 tasks (4-6 min)
- Results and discussion (1-2 min)

**Technical Requirements:**
- 1080p resolution minimum
- Clear narration (can be voiceover)
- Show code snippets for key components
- Upload to YouTube (unlisted or public)

**Tools:**
- OBS Studio (free screen recorder)
- DaVinci Resolve (free video editor)
- SimpleScreenRecorder (Linux)

### 3. Final Report (5-10 pages)

**Template:**

```markdown
# [Project Title]

## Abstract (150-250 words)
Problem, approach, results summary

## 1. Introduction
- Motivation
- Related work (cite 3-5 papers/projects)
- Contributions

## 2. System Design
- Architecture diagram
- Component descriptions
- Technology choices and justifications

## 3. Implementation
### 3.1 ROS 2 Integration
- Node graph
- Message/service definitions
- Launch file strategy

### 3.2 Simulation Environment
- World design
- Robot model
- Sensor configuration

### 3.3 NVIDIA Isaac Integration
- Synthetic data pipeline
- GPU acceleration details
- Performance comparison (CPU vs GPU)

### 3.4 VLA Model
- Model architecture
- Training/fine-tuning process
- Inference pipeline

## 4. Evaluation
- Test scenarios
- Performance metrics
- Comparison to baselines
- Failure case analysis

## 5. Results
- Tables and graphs
- Qualitative observations
- Demo screenshots

## 6. Discussion
- Challenges and solutions
- Limitations
- Future work

## 7. Conclusion

## References (IEEE format)
```

### 4. Presentation (10 minutes + 5 Q&A)

**Slide Outline (12-15 slides):**
1. Title (name, project title, date)
2. Problem statement
3. Related work
4. System architecture
5-7. Implementation highlights (3 slides)
8-9. Demo (embedded video or live)
10-11. Results (metrics, graphs)
12. Challenges and lessons learned
13. Future work
14. Conclusion
15. Thank you + questions

**Presentation Tips:**
- Practice! Aim for 9 minutes (buffer for issues)
- Use animations sparingly
- Show code only if critical
- Have backup plan if live demo fails

## 🧪 Testing Requirements

### Unit Tests

**Minimum coverage: 50% of custom code**

```python
# Example: test_object_detector.py
import unittest
from robot_perception.object_detector import YOLODetector

class TestObjectDetector(unittest.TestCase):
    def setUp(self):
        self.detector = YOLODetector(model_path='yolov8n.pt')

    def test_detection_returns_bboxes(self):
        image = self.load_test_image('test_scene.jpg')
        detections = self.detector.detect(image)
        self.assertGreater(len(detections), 0)

    def test_confidence_threshold(self):
        image = self.load_test_image('test_scene.jpg')
        detections = self.detector.detect(image, confidence=0.8)
        for det in detections:
            self.assertGreaterEqual(det.confidence, 0.8)
```

### Integration Tests

**Scenarios:**
1. Full system launch (no crashes)
2. Language command → action execution
3. Navigation to multiple waypoints
4. Object detection → grasp → place

### Performance Benchmarks

**Metrics to report:**

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

| Metric | Target | How to Measure |
|--------|--------|----------------|
| **Task Success Rate** | >80% | 10 test commands, count successes |
| **Language→Action Latency** | &lt;5 seconds | Time from command to first action |
| **Navigation Speed** | >0.3 m/s average | Distance / time to waypoint |
| **Grasp Success Rate** | >70% | 10 grasp attempts, count successes |
| **VLA Inference Time** | &lt;500ms | Average over 100 inferences |

</div>

## 🚀 Deployment Options

### Option 1: Simulation-Only

**Platforms:**
- Gazebo Fortress (CPU-based)
- NVIDIA Isaac Sim (GPU-required)
- Unity (ML-Agents)

**Pros:** Consistent, reproducible, no hardware costs

**Cons:** Sim-to-real gap not addressed

### Option 2: Physical Robot (Bonus +5%)

**Requirements:**
- Jetson Orin Nano or better
- Mobile base or robot arm
- Sensors matching simulation

**Deployment Steps:**
1. Validate in simulation
2. Deploy ROS 2 nodes to Jetson
3. Calibrate sensors (camera, LiDAR)
4. Test in controlled environment
5. Iterate on failures

**Documentation Required:**
- Hardware bill of materials
- Wiring diagram
- Calibration procedure
- Safety considerations

## 📅 Milestones and Deadlines

### Week 10 (Mar 3-9)

- [ ] Proposal submitted (if custom project)
- [ ] Development environment set up
- [ ] Initial ROS 2 nodes communicating

### Week 11 (Mar 10-16)

- [ ] Simulation environment complete
- [ ] VLA model integrated
- [ ] First end-to-end test passing

### Week 12 (Mar 17-23)

- [ ] All features implemented
- [ ] Testing and bug fixes
- [ ] Documentation 50% complete

### Week 13 (Mar 24-30)

- [ ] Code freeze (March 31)
- [ ] Documentation complete
- [ ] Demo video recorded

### Presentation Week (Apr 7-11)

- [ ] Final submission (April 4)
- [ ] Presentations (April 11-12)

## 🏅 Grading Rubric Summary

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

| Category | Points | Weight |
|----------|--------|--------|
| **Functionality** | 24 / 35 | 68.5% |
| - ROS 2 Integration | 6 | |
| - Simulation Quality | 5 | |
| - Isaac Integration | 5 | |
| - VLA Implementation | 8 | |
| **Innovation** | 3 / 35 | 8.5% |
| **Documentation** | 2 / 35 | 5.7% |
| **Presentation** | 6 / 35 | 17.1% |
| **Bonus (Hardware)** | +5 | Optional |
| **Total** | **35 points** | |

</div>

## 🆘 Getting Help

### Office Hours
- Dedicated capstone hours: Thursdays 3-5 PM
- By appointment: Email course-staff@example.com

### Peer Review
- Week 11: Submit draft for peer feedback
- Week 12: Receive 2 peer reviews
- Incorporate feedback by Week 13

### Common Pitfalls

**Scope Creep:**
- Start with minimum viable product
- Add features only after core works

**Integration Hell:**
- Test module integrations early (Week 10)
- Use Docker for reproducibility

**Last-Minute Debugging:**
- Code freeze is firm (no extensions)
- Buffer time for unexpected issues

## 🌟 Example Projects (From Previous Cohorts)

### Example 1: "Coffee Fetch Bot"

- Language: "Bring me a coffee from the kitchen counter"
- Navigation: A* planning in office environment
- Manipulation: Parallel gripper with force feedback
- Innovation: Spill detection and recovery

**Results:** 85% task success, featured on course website

### Example 2: "Warehouse Inventory Drone"

- Language: "Scan aisle 3 and report missing items"
- Perception: Barcode reading + shelf state estimation
- Innovation: Multi-robot coordination for faster scanning

**Results:** Processed 100 items/hour, open-sourced

## 📚 Resources

**Official Documentation:**
- [ROS 2 Humble Docs](https://docs.ros.org/en/humble/)
- [NVIDIA Isaac Sim](https://docs.omniverse.nvidia.com/app_isaacsim/app_isaacsim/overview.html)
- [RT-1 Paper](https://arxiv.org/abs/2212.06817)

**Community Support:**
- Discord: #capstone-help
- ROS Answers: Tag with [capstone]
- GitHub Discussions: Course repository

---

<div style={{textAlign: 'center', marginTop: '2rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '1px solid #6DDAF1'}}>

**Ready to build the future of robotics?**

Start your proposal: [Capstone Proposal Template](#)

**Questions?**

Capstone FAQ: [View Common Questions](#)

</div>
