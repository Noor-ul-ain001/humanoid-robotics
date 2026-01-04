---
sidebar_position: 51
title: Hardware Requirements & Setup
description: Workstation specifications, Jetson options, robot kits, and cloud alternatives for Physical AI development
---

# Hardware Requirements & Setup

<div style={{backgroundColor: '#0B202B', padding: '2rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

## Choose Your Hardware Path

Physical AI development requires computational power for simulation, training, and deployment. This guide helps you select hardware based on your budget and learning goals.

</div>

## 💻 Development Workstation

### Option 1: Minimum Configuration (Simulation-Only)

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

**Total Cost: $800-1200**

| Component | Specification | Purpose |
|-----------|---------------|---------|
| **CPU** | Intel i5-12400 / AMD Ryzen 5 5600X | ROS 2 nodes, compilation |
| **RAM** | 16 GB DDR4-3200 | Multiple simulations |
| **GPU** | Integrated (iGPU) or GTX 1650 | Basic Gazebo rendering |
| **Storage** | 256 GB NVMe SSD | Fast boots, workspace |
| **OS** | Ubuntu 22.04 LTS | ROS 2 Humble support |

**What You Can Do:**
- All ROS 2 modules (1-3)
- Gazebo simulation (lower framerates)
- Basic Unity scenes
- VLA inference (slow, CPU-based)

**Limitations:**
- Isaac Sim not supported (requires RTX GPU)
- Slow VLA training (use cloud instead)
- Limited multi-robot simulations

</div>

### Option 2: Recommended Configuration (Full Course)

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

**Total Cost: $1800-2500**

| Component | Specification | Purpose |
|-----------|---------------|---------|
| **CPU** | Intel i7-13700K / AMD Ryzen 7 7700X | Multi-threading for parallel sims |
| **RAM** | 32 GB DDR4-3600 / DDR5-5200 | Large datasets, Isaac Sim |
| **GPU** | NVIDIA RTX 3060 Ti (8GB) or RTX 4060 Ti (16GB) | Isaac Sim, VLA training |
| **Storage** | 512 GB NVMe SSD + 1 TB HDD | Datasets, checkpoints |
| **OS** | Ubuntu 22.04 LTS (dual boot with Windows optional) | Native ROS 2, Isaac compatibility |

**What You Can Do:**
- All course modules at full quality
- NVIDIA Isaac Sim with ray tracing
- VLA model fine-tuning (small models)
- Multi-robot simulations (5-10 robots)
- Real-time sensor processing

**Why RTX GPU?:**
- Isaac Sim requires RTX for ray-traced rendering
- Tensor Cores accelerate VLA inference
- CUDA support for ROS 2 GPU packages

</div>

### Option 3: Professional Configuration (Research/Production)

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

**Total Cost: $3500-5000+**

| Component | Specification | Purpose |
|-----------|---------------|---------|
| **CPU** | AMD Ryzen 9 7950X / Intel i9-13900K | Maximum compilation speed |
| **RAM** | 64 GB DDR5-6000 | Large-scale simulations |
| **GPU** | NVIDIA RTX 4080 (16GB) or RTX 4090 (24GB) | Train large VLA models locally |
| **Storage** | 1 TB NVMe SSD (Gen4) + 2 TB NVMe SSD | Fast dataset loading |
| **Cooling** | AIO liquid cooler | Extended training sessions |
| **PSU** | 850W 80+ Gold | GPU power delivery |

**Advanced Capabilities:**
- Train RT-1/RT-2 style models
- 100+ robot swarm simulations
- Real-time 3D mapping (SLAM)
- Photorealistic synthetic datasets

</div>

## 📱 Edge Devices (Jetson Ecosystem)

### NVIDIA Jetson Comparison

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

| Model | Price | GPU | RAM | Use Case |
|-------|-------|-----|-----|----------|
| **Jetson Nano** | $99 (discontinued, used $60-80) | 128 CUDA cores | 4 GB | Learning, hobby projects |
| **Jetson Orin Nano** | $499 | 1024 CUDA cores | 8 GB | Small mobile robots |
| **Jetson Orin NX** | $899 | 1024 CUDA cores | 16 GB | Advanced manipulation |
| **Jetson AGX Orin** | $1,999 | 2048 CUDA cores | 32/64 GB | Production robotics |

**Included with Jetson:**
- JetPack SDK (Ubuntu 20.04/22.04)
- CUDA, cuDNN, TensorRT
- Isaac ROS packages
- VPI (Vision Programming Interface)

</div>

### Recommended Jetson Setup

**For Course Capstone:**

```mermaid
graph LR
    A[Jetson Orin Nano 8GB] --> B[Camera Module]
    A --> C[USB LiDAR<br/>RPLiDAR A1]
    A --> D[Motor Controller<br/>ODrive/Roboclaw]
    A --> E[IMU Sensor<br/>MPU9250]

    style A fill:#6DDAF1,stroke:#0B202B,color:#0B202B
```

**Total Cost: $800-1000**
- Jetson Orin Nano Dev Kit: $499
- RPLiDAR A1: $99
- Intel RealSense D435i: $199
- Motor controller + motors: $150-200
- Chassis and power: $100-150

## 🤖 Complete Robot Kits

### Option 1: TurtleBot 4 (Mobile Robot)

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

**Price: $1,495 (Standard) / $2,295 (Pro)**

**Included:**
- Create 3 mobile base
- RPLiDAR A1 laser scanner
- OAK-D Lite camera (spatial AI)
- Raspberry Pi 4 (8GB RAM)
- Pre-installed ROS 2 Humble

**Pros:**
- Official ROS 2 platform
- Extensive tutorials and community
- Nav2 stack pre-configured
- SLAM mapping ready

**Cons:**
- Limited compute (Pi 4, no GPU)
- No manipulation capability
- Expensive for hobby use

**Best For:** Navigation and SLAM learning (Module 2)

</div>

### Option 2: ROSbot 2 PRO (Research Platform)

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

**Price: $3,799**

**Included:**
- LIDAR, RGB-D camera, IMU
- Intel NUC i7 (upgradeable)
- Odometry encoders
- Mecanum wheels (omni-directional)
- ROS 2 and Gazebo examples

**Pros:**
- Powerful onboard compute
- Professional-grade sensors
- Modular design (add arms, etc.)
- Cloud connectivity

**Cons:**
- High cost
- Overkill for beginners

**Best For:** Full course + research projects

</div>

### Option 3: DIY Kit (Budget-Friendly)

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

**Price: $300-500**

**Parts List:**
- Jetson Nano 4GB (used): $60-80
- Yahboom ROS Robot Car chassis: $150
- RPLiDAR A1 (or cheaper YDLiDAR): $80-100
- USB webcam or Pi camera: $20-30
- Power bank (20,000mAh): $40

**Assembly Required:** 5-10 hours

**Pros:**
- Learning experience (build from scratch)
- Customizable
- Cost-effective

**Cons:**
- Troubleshooting required
- No official support
- Lower reliability

**Best For:** Hands-on learners on a budget

</div>

## ☁️ Cloud Alternatives (No Local GPU)

### NVIDIA Omniverse Cloud

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

**Cost: $9.99/month (individual) or free trials**

**Includes:**
- Isaac Sim in the cloud
- Streaming to browser (no local GPU needed)
- 100 GB cloud storage
- Pre-built robot models

**Use For:** Module 3 (Isaac Sim) if no RTX GPU

**Limitations:**
- Requires stable internet (10+ Mbps)
- 200ms+ latency for interactivity

</div>

### Google Colab (VLA Training)

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

**Cost: Free (T4 GPU) / $10/month (Pro with A100)**

**Use For:** Module 4 VLA model training

**Example Workflow:**
```python
# Mount Google Drive
from google.colab import drive
drive.mount('/content/drive')

# Install dependencies
!pip install torch transformers accelerate

# Train VLA model
!python train_vla.py --dataset /content/drive/MyDrive/robot_data
```

**Limitations:**
- Session timeouts (12 hours)
- Cannot deploy to real robots directly
- Internet required for dataset upload

</div>

### AWS RoboMaker (Enterprise)

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

**Cost: Pay-as-you-go ($5-20/hour for GPU instances)**

**Use For:**
- Large-scale simulations
- CI/CD testing
- Multi-robot coordination

**Not Recommended for Students:** High cost without free tier

</div>

## 🛠️ Required Accessories

### Essential Tools

| Item | Cost | Purpose |
|------|------|---------|
| **Screwdriver set** | $20 | Robot assembly |
| **Multimeter** | $15 | Debugging electronics |
| **USB hub (powered)** | $25 | Connect multiple sensors |
| **HDMI cable + monitor** | $50 | Jetson debugging |
| **MicroSD cards (64GB+)** | $15 each | Jetson OS, backups |

### Safety Equipment

| Item | Cost | Purpose |
|------|------|---------|
| **Safety glasses** | $10 | Soldering, mechanical work |
| **ESD wrist strap** | $8 | Protect electronics |
| **Fire extinguisher** | $30 | LiPo battery safety |

## 🎯 Recommendations by Learning Goal

### Goal: Complete Course (Simulation-Focused)

**Budget: $1,000-1,500**
- Mid-range PC with RTX 3060
- No physical robot (use Gazebo/Isaac Sim)
- Cloud compute for heavy VLA training

**Pros:** Maximum learning, minimal physical complexity

### Goal: Complete Course + Deploy to Hardware

**Budget: $2,500-3,500**
- Recommended PC configuration
- Jetson Orin Nano kit
- TurtleBot 4 Standard OR DIY robot

**Pros:** End-to-end experience, portfolio projects

### Goal: Professional Development / Research

**Budget: $5,000+**
- Professional PC (RTX 4080/4090)
- Jetson AGX Orin
- ROSbot 2 PRO or custom build
- Multiple camera/LiDAR sensors

**Pros:** Industry-relevant, publish-quality work

## 📦 Shipping and Availability

### Lead Times (as of 2025)

| Item | Typical Lead Time |
|------|-------------------|
| PC components (in stock) | 1-3 days |
| Jetson Orin series | 2-4 weeks |
| TurtleBot 4 | 4-6 weeks |
| RPLiDAR | 1-2 weeks |
| Custom robot parts | 2-8 weeks |

**Recommendation:** Order Jetson/robots early (Week 1-2) to have by Module 3

## 🌍 International Considerations

### Shipping Restrictions

- **Jetson devices:** Export controlled (requires end-user declaration)
- **LiDAR sensors:** Check import regulations
- **Batteries:** LiPo batteries restricted on flights

### Voltage Compatibility

- Most robotics components use 5-24V DC (universal)
- AC adapters: Check 110V vs 220V compatibility
- Use international power adapter if needed

## 📞 Vendor Recommendations

### Trusted Suppliers

**USA:**
- **PC Parts:** Newegg, Micro Center, Amazon
- **Jetson:** NVIDIA Store, Seeed Studio, Sparkfun
- **Robots:** Clearpath Robotics, Robotis, Yahboom

**International:**
- **Europe:** RS Components, Conrad
- **Asia:** Taobao, AliExpress (longer shipping)

### Student Discounts

- **GitHub Student Developer Pack:** Free JetBrains IDEs, cloud credits
- **NVIDIA Academic Program:** Discounted Jetson units (verify with university)
- **ROS.org Education:** Free training materials

---

<div style={{textAlign: 'center', marginTop: '2rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '1px solid #6DDAF1'}}>

**Still unsure what to buy?**

Join our Discord hardware channel: [#hardware-advice](https://discord.gg/physical-ai)

**Budget too tight?**

Contact your institution about equipment loan programs for course participants

</div>
