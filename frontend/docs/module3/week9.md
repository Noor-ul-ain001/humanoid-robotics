---
sidebar_position: 4
title: Week 9 - Isaac ROS 2 Integration
description: Deploy Isaac perception packages to Jetson and integrate with ROS 2 Nav2 stack
---

# Week 9: Isaac ROS 2 Integration

<div style={{backgroundColor: '#0B202B', padding: '2rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

## This Week's Mission

Bridge Isaac Sim training to real-world deployment. Install Isaac ROS packages on Jetson, achieve &lt;100ms perception latency, and integrate with Nav2 for autonomous navigation.

</div>

## 🔧 Part 1: Isaac ROS Installation

### On Jetson Orin

```bash
# Flash JetPack 5.1.2
# (Use NVIDIA SDK Manager from x86 host)

# Install Isaac ROS (on Jetson)
sudo apt-get update
sudo apt-get install -y ros-humble-isaac-ros-base

# Verify
ros2 pkg list | grep isaac
```

### Docker Setup (Recommended)

```bash
# Install NVIDIA Container Toolkit
distribution=$(. /etc/os-release;echo $ID$VERSION_ID)
curl -s -L https://nvidia.github.io/nvidia-docker/gpgkey | sudo apt-key add -
curl -s -L https://nvidia.github.io/nvidia-docker/$distribution/nvidia-docker.list | sudo tee /etc/apt/sources.list.d/nvidia-docker.list

sudo apt-get update && sudo apt-get install -y nvidia-container-toolkit
sudo systemctl restart docker

# Pull Isaac ROS image
docker pull nvcr.io/nvidia/isaac-ros:humble
```

## 📡 Part 2: Real-time Perception

### Stereo Depth

```bash
ros2 launch isaac_ros_stereo_image_proc stereo_image_proc.launch.py
```

### Visual Odometry

```bash
ros2 launch isaac_ros_visual_slam isaac_ros_visual_slam.launch.py
```

## 🗺️ Part 3: Nav2 Integration

### Launch File

```python
from launch import LaunchDescription
from launch_ros.actions import Node

def generate_launch_description():
    return LaunchDescription([
        Node(
            package='isaac_ros_visual_slam',
            executable='visual_slam_node',
            name='visual_slam'
        ),
        Node(
            package='isaac_ros_dope',
            executable='dope_node',
            name='object_detection'
        ),
        Node(
            package='nav2_bringup',
            executable='navigation',
            name='nav2'
        )
    ])
```

## 🎯 Week 9 Capstone

Deploy Isaac ROS to physical robot or Jetson.

**Requirements:**
- Isaac ROS running on Jetson
- &lt;100ms perception latency
- Nav2 integration
- Autonomous waypoint navigation

## 🚦 Navigation

<div style={{display: 'flex', justifyContent: 'space-between', marginTop: '3rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

<div>
**Previous**: [Week 8: Isaac SDK](./week8.md)
</div>

<div>
**Next**: [Module 4: VLA Systems →](../module4/overview.md)
</div>

</div>

---

<div style={{textAlign: 'center', marginTop: '2rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '1px solid #6DDAF1'}}>

**Module 3 Complete!** Next: Vision-Language-Action models for natural language robot control.

</div>
