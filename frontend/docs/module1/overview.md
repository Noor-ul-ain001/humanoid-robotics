---
sidebar_position: 1
title: Module 1 Overview - ROS 2 Fundamentals
description: Master the Robot Operating System 2, the industry-standard middleware for robot communication and control
---

# Module 1: ROS 2 - The Robotic Nervous System

<div style={{backgroundColor: '#0B202B', padding: '2rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginBottom: '2rem'}}>

## Why ROS 2 Matters

ROS 2 (Robot Operating System 2) is the **de facto standard** for robot software development. Used by Tesla (Optimus), NASA (Mars rovers), Boston Dynamics, and thousands of robotics companies worldwide, ROS 2 provides the communication backbone that connects sensors, actuators, and AI algorithms.

</div>

## 📚 Module Overview (3 Weeks)

```mermaid
graph LR
    A[Week 1<br/>Setup & Basics] --> B[Week 2<br/>Communication<br/>Patterns]
    B --> C[Week 3<br/>Packages &<br/>Launch Files]

    A --> D[Installation<br/>CLI Tools<br/>First Node]
    B --> E[Topics<br/>Services<br/>Actions]
    C --> F[Workspaces<br/>Custom Messages<br/>Orchestration]

    style A fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style B fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style C fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style D fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
    style E fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
    style F fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
```

## 🎯 Learning Objectives

By the end of this module, you will:

<div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', margin: '2rem 0'}}>

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

### 🔧 Technical Skills
- Install ROS 2 Humble on Ubuntu
- Write nodes in Python and C++
- Publish/subscribe to topics
- Create custom message types
- Build multi-node systems
- Use launch files for orchestration

</div>

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

### 🧠 Conceptual Understanding
- ROS 2 architecture vs ROS 1
- DDS middleware layer
- Quality of Service (QoS) policies
- Node lifecycle management
- Graph-based robot systems
- Workspace organization

</div>

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

### 🚀 Practical Applications
- Robot teleoperation system
- Sensor data aggregation
- Multi-robot coordination
- Real-time visualization (RViz2)
- Data logging and playback
- Debugging with CLI tools

</div>

</div>

## 🏗️ ROS 2 Architecture

### The Big Picture

```mermaid
graph TB
    subgraph "Your Robot System"
        A[Sensors<br/>Camera, LiDAR, IMU] --> B[ROS 2 Nodes]
        B --> C[Actuators<br/>Motors, Servos]

        B --> D[Topics<br/>Pub/Sub]
        B --> E[Services<br/>Request/Reply]
        B --> F[Actions<br/>Long-running Tasks]

        D --> G[Perception Node]
        D --> H[Planning Node]
        D --> I[Control Node]

        G --> H
        H --> I
    end

    subgraph "DDS Middleware"
        D -.-> J[Data Distribution Service]
        E -.-> J
        F -.-> J
    end

    style A fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
    style C fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
    style B fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style D fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style E fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style F fill:#6DDAF1,stroke:#0B202B,color:#0B202B
```

### ROS 2 vs ROS 1: Key Differences

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

| Feature | ROS 1 (Melodic/Noetic) | ROS 2 (Humble/Iron) |
|---------|------------------------|---------------------|
| **Middleware** | Custom TCP/UDP (roscore required) | DDS (decentralized, no master) |
| **Real-time** | ❌ Not real-time capable | ✅ Real-time with RT kernel |
| **Security** | ⚠️ No built-in encryption | ✅ DDS security (SROS2) |
| **Multi-robot** | ⚠️ Complex setup | ✅ Native multi-robot support |
| **Python Version** | Python 2.7 (EOL) | Python 3.8+ |
| **Windows Support** | ❌ WSL only | ✅ Native Windows support |
| **Embedded Systems** | ⚠️ Limited | ✅ Micro-ROS for MCUs |

</div>

## 🔄 Communication Patterns

ROS 2 provides three primary communication patterns:

### 1. Topics (Pub/Sub) - Continuous Data Streams

```mermaid
sequenceDiagram
    participant Camera as Camera Node
    participant Topic as /camera/image
    participant CV as Computer Vision Node
    participant Display as Display Node

    Camera->>Topic: Publish image (30 Hz)
    Topic->>CV: Subscribe
    Topic->>Display: Subscribe

    Note over Camera,Display: Multiple subscribers, one publisher
    Note over Topic: Asynchronous, one-way
```

**Use Cases:**
- Sensor data (cameras, LiDAR, IMU)
- Robot state (odometry, joint positions)
- Diagnostic information

### 2. Services (Request/Reply) - One-time Queries

```mermaid
sequenceDiagram
    participant Client as Navigation Node
    participant Service as /get_map
    participant Server as Mapping Node

    Client->>Service: Request map
    Service->>Server: Forward request
    Server->>Service: Generate map
    Service->>Client: Return map

    Note over Client,Server: Synchronous, blocking
    Note over Service: Two-way communication
```

**Use Cases:**
- Configuration queries
- State snapshots
- Simple calculations

### 3. Actions (Goal-Based) - Long-running Tasks

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Active : Send Goal
    Active --> Feedback : Progress Updates
    Feedback --> Feedback : Continuous
    Feedback --> Success : Goal Reached
    Feedback --> Aborted : Error
    Feedback --> Canceled : User Cancel
    Success --> [*]
    Aborted --> [*]
    Canceled --> [*]

    note right of Feedback: Examples: Navigation<br/>Object grasping<br/>Trajectory execution
```

**Use Cases:**
- Navigation to waypoint
- Object manipulation
- Trajectory following

## 🛠️ Development Workflow

### Typical ROS 2 Project Structure

```
my_robot_ws/
├── src/                          # Source space
│   ├── my_robot_description/     # URDF models
│   ├── my_robot_bringup/         # Launch files
│   ├── my_robot_control/         # Control nodes
│   └── my_robot_perception/      # Sensor processing
├── build/                        # Build artifacts (auto-generated)
├── install/                      # Installed packages (auto-generated)
└── log/                          # Build logs (auto-generated)
```

### Build and Run Cycle

```mermaid
graph LR
    A[Write Code] --> B[colcon build]
    B --> C[source install/setup.bash]
    C --> D[ros2 run package node]
    D --> E{Works?}
    E -->|No| F[Debug with<br/>ros2 topic echo<br/>ros2 node info]
    F --> A
    E -->|Yes| G[Deploy]

    style A fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
    style B fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style C fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style D fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style G fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
```

## 📦 Essential Packages

### Core ROS 2 Tools

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

| Package | Purpose | Week Introduced |
|---------|---------|-----------------|
| **rclpy** | Python client library | Week 1 |
| **rclcpp** | C++ client library | Week 2 |
| **std_msgs** | Standard message types | Week 1 |
| **geometry_msgs** | Geometry primitives (Point, Pose, Twist) | Week 2 |
| **sensor_msgs** | Sensor data (Image, LaserScan, IMU) | Week 2 |
| **tf2** | Coordinate frame transformations | Week 3 |
| **RViz2** | 3D visualization | Week 2 |
| **rqt** | GUI tools (graph viewer, console) | Week 1 |

</div>

## 🎓 Week-by-Week Breakdown

### Week 1: Installation and First Steps

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

**Topics:**
- Installing ROS 2 Humble on Ubuntu 22.04
- Understanding the ROS 2 CLI (`ros2` command)
- Creating your first Python publisher/subscriber
- Visualizing the computation graph with `rqt_graph`

**Deliverable:** Turtlesim teleoperation with custom velocity commands

</div>

### Week 2: Communication Mastery

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

**Topics:**
- Deep dive into topics, services, and actions
- Quality of Service (QoS) profiles
- Writing C++ nodes (comparing with Python)
- Parameters and dynamic reconfiguration

**Deliverable:** Multi-sensor fusion node (camera + LiDAR simulator)

</div>

### Week 3: Professional Development Practices

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

**Topics:**
- Creating ROS 2 packages with `colcon`
- Custom message and service definitions
- Launch files in Python and XML
- Integration testing with `launch_testing`

**Deliverable:** Complete robot bringup system with launch files

</div>

## 🔬 Hands-On Labs

Each week includes 3-4 progressive labs:

```mermaid
graph TD
    A[Lab 1: Guided Tutorial<br/>Follow step-by-step] --> B[Lab 2: Modify & Extend<br/>Change parameters, add features]
    B --> C[Lab 3: Build from Scratch<br/>Apply concepts independently]
    C --> D[Lab 4: Challenge<br/>Optional advanced task]

    style A fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style B fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style C fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style D fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
```

## 💻 Software Requirements

### Installation Checklist

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

✅ **Operating System**: Ubuntu 22.04 LTS (Jammy Jellyfish)
- Alternative: Ubuntu 20.04 with ROS 2 Galactic (older)
- Not recommended: Windows (use WSL2 or Docker)

✅ **Disk Space**: 10 GB minimum
- ROS 2 Humble base: ~1.5 GB
- Additional packages: ~2 GB
- Workspace builds: ~5 GB

✅ **Network**: Stable internet for `apt` package installation

</div>

## 🎯 Module Success Criteria

You've mastered Module 1 when you can:

<div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', margin: '1.5rem 0'}}>

<div style={{backgroundColor: '#0B202B', padding: '1rem', borderRadius: '8px', border: '1px solid #6DDAF1'}}>

### Technical Checkpoints

- [ ] Install ROS 2 Humble without errors
- [ ] Create a package from scratch
- [ ] Write publisher/subscriber in Python
- [ ] Write a service server in C++
- [ ] Design custom message types
- [ ] Launch multi-node systems
- [ ] Visualize data in RViz2

</div>

<div style={{backgroundColor: '#0B202B', padding: '1rem', borderRadius: '8px', border: '1px solid #6DDAF1'}}>

### Conceptual Understanding

- [ ] Explain DDS middleware role
- [ ] Choose appropriate QoS policies
- [ ] Debug node communication issues
- [ ] Organize workspace efficiently
- [ ] Use CLI tools for introspection
- [ ] Read ROS 2 documentation
- [ ] Contribute to ROS community

</div>

</div>

## 🏆 Capstone: Robot Soccer Referee

At the end of Week 3, you'll build a **robot soccer referee system**:

```mermaid
graph LR
    A[Camera Node<br/>Ball Detection] --> B[Referee Logic<br/>Rule Enforcement]
    C[Robot 1<br/>Teleoperation] --> B
    D[Robot 2<br/>Teleoperation] --> B
    B --> E[Scoreboard<br/>Visualization]
    B --> F[Whistle Node<br/>Audio Alerts]

    style A fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
    style C fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
    style D fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
    style B fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style E fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
    style F fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
```

**Features:**
- Real-time ball tracking
- Collision detection
- Score tracking with RViz markers
- Multi-robot coordination
- Custom messages for game events

## 📚 Additional Resources

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

### Official Documentation
- [ROS 2 Humble Docs](https://docs.ros.org/en/humble/)
- [ROS 2 Tutorials](https://docs.ros.org/en/humble/Tutorials.html)
- [ROS Answers Forum](https://answers.ros.org/)

### Recommended Books
- *A Gentle Introduction to ROS* by Jason M. O'Kane
- *Programming Robots with ROS* by Morgan Quigley et al.
- *ROS 2 Cookbook* by Packt Publishing (2024)

### Video Courses
- The Construct (theconstructsim.com) - Interactive ROS 2 courses
- Udemy: ROS 2 for Beginners
- YouTube: Articulated Robotics channel

</div>

## 🚦 Navigation

<div style={{display: 'flex', justifyContent: 'space-between', marginTop: '3rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

<div>
**Previous**: [Introduction](../intro.md)
</div>

<div>
**Next**: [Week 1: ROS 2 Installation & Basics →](./week1.md)
</div>

</div>

---

<div style={{textAlign: 'center', marginTop: '2rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '1px solid #6DDAF1'}}>

**Estimated Time**: 3 weeks (20-25 hours total)

**Difficulty**: ⭐⭐⚪⚪⚪ Beginner-Intermediate

**Prerequisites**: Python basics, Linux familiarity

</div>
