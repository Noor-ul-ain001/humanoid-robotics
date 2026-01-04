---
sidebar_position: 3
title: Week 8 - Isaac SDK & Perception GEMs
description: Leverage pre-trained perception models and Isaac GEMs for object detection and pose estimation
---

# Week 8: Isaac SDK & Perception GEMs

<div style={{backgroundColor: '#0B202B', padding: '2rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

## This Week's Mission

Deploy NVIDIA's pre-trained perception models. Learn DOPE (object detection), FoundationPose, and other Isaac GEMs to achieve real-time 3D object recognition - trained entirely on synthetic data.

</div>

## 🧠 Part 1: Isaac Perception Stack

### DOPE (Deep Object Pose Estimation)

**Trained on synthetic data only, works in real world!**

```bash
# Install Isaac ROS DOPE
sudo apt-get install ros-humble-isaac-ros-dope

# Download pre-trained weights
cd ~/ros2_ws/src
git clone https://github.com/NVIDIA-ISAAC-ROS/isaac_ros_pose_estimation
cd isaac_ros_pose_estimation/isaac_ros_dope/models
./download_models.sh
```

**DOPE Node:**

```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image
from vision_msgs.msg import Detection3DArray
from cv_bridge import CvBridge

class DOPEDetector(Node):
    def __init__(self):
        super().__init__('dope_detector')

        self.sub = self.create_subscription(
            Image,
            '/camera/color/image_raw',
            self.image_callback,
            10
        )

        self.pub = self.create_publisher(
            Detection3DArray,
            '/detections',
            10
        )

        self.bridge = CvBridge()

    def image_callback(self, msg):
        # DOPE inference handled by isaac_ros_dope node
        pass


def main():
    rclpy.init()
    node = DOPEDetector()
    rclpy.spin(node)
    rclpy.shutdown()
```

**Launch DOPE:**

```bash
ros2 launch isaac_ros_dope isaac_ros_dope.launch.py \
  model_file_path:=~/models/Ketchup.pth \
  object_name:=Ketchup
```

### FoundationPose (6-DOF Pose)

```bash
# Install
sudo apt-get install ros-humble-isaac-ros-foundationpose

# Run
ros2 launch isaac_ros_foundationpose foundationpose.launch.py
```

## 🎨 Part 2: Training on Synthetic Data

### Generate Training Dataset

```python
import omni.replicator.core as rep

# Object of interest
object_path = "/World/Ketchup"

# Randomize viewpoints
camera = rep.create.camera()

with rep.trigger.on_frame(num_frames=5000):
    # Randomize camera
    with camera:
        rep.modify.pose(
            position=rep.distribution.uniform((0.5,0.5,0.3), (1.5,1.5,1.0)),
            look_at=object_path
        )

    # Randomize object pose
    with rep.get.prims(path_pattern=object_path):
        rep.modify.pose(
            rotation=rep.distribution.uniform((0,0,0), (360,360,360))
        )

    # Randomize lighting
    lights = rep.get.light()
    with lights:
        rep.modify.attribute(
            "intensity",
            rep.distribution.uniform(500, 5000)
        )

# Write in DOPE format
writer = rep.WriterRegistry.get("DOPEWriter")
writer.initialize(output_dir="~/dope_training_data")
writer.attach([rep.create.render_product(camera, (640, 480))])

rep.orchestrator.run()
```

### Training DOPE Model

```bash
# Clone DOPE training repo
git clone https://github.com/NVlabs/Deep_Object_Pose
cd Deep_Object_Pose

# Install dependencies
pip install -r requirements.txt

# Train
python train.py \
  --data ~/dope_training_data \
  --object Ketchup \
  --epochs 60 \
  --batch-size 32
```

## 🔍 Part 3: Other Isaac GEMs

### cuVSLAM (Visual SLAM)

```bash
ros2 launch isaac_ros_visual_slam isaac_ros_visual_slam.launch.py
```

### Depth Segmentation

```bash
ros2 launch isaac_ros_depth_segmentation depth_segmentation.launch.py
```

### AprilTag Detection

```bash
ros2 launch isaac_ros_apriltag apriltag.launch.py
```

## 🎯 Week 8 Capstone: Object Detection Pipeline

Train and deploy object detection for warehouse items.

**Deliverables:**
- 5000+ synthetic images
- Trained DOPE model
- ROS 2 detection node
- >80% detection accuracy

## 🚦 Navigation

<div style={{display: 'flex', justifyContent: 'space-between', marginTop: '3rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

<div>
**Previous**: [Week 7: Isaac Sim](./week7.md)
</div>

<div>
**Next**: [Week 9: Isaac ROS 2 →](./week9.md)
</div>

</div>
