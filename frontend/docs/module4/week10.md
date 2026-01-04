---
sidebar_position: 2
title: Week 10 - Vision-Language-Action Basics
description: Understand VLA architecture, install OpenVLA, and run inference on manipulation tasks
---

# Week 10: VLA Basics & OpenVLA

<div style={{backgroundColor: '#0B202B', padding: '2rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

## This Week's Mission

Understand how language becomes action. Install OpenVLA, explore the RT-1/RT-2 architecture, and run your first language-conditioned manipulation policy.

</div>

## 🧠 Part 1: VLA Architecture

### RT-1 Overview

**Robotics Transformer 1 (RT-1)** - Google's breakthrough VLA:

```mermaid
graph LR
    A[Language<br/>'pick cup'] --> B[T5 Encoder<br/>512-dim]
    C[6 Camera Views] --> D[EfficientNet<br/>Feature Maps]

    B --> E[Token Fusion]
    D --> E

    E --> F[Transformer<br/>8 layers]
    F --> G[Action Tokens<br/>7-DOF + gripper]

    style E fill:#6DDAF1,stroke:#0B202B,color:#0B202B
```

**Key Innovation:** Treats actions as tokens, enabling transformer architecture for robotics.

### Action Tokenization

```python
# RT-1 action space (7-DOF arm + gripper)
action_spec = {
    'world_vector': (3,),     # dx, dy, dz (end-effector translation)
    'rotation_delta': (3,),   # roll, pitch, yaw deltas
    'gripper_closedness': (1,),  # 0 (open) to 1 (closed)
    'terminate_episode': (1,)    # Binary flag
}

# Example action
action = {
    'world_vector': [0.1, 0.0, -0.05],  # Move right 10cm, down 5cm
    'rotation_delta': [0.0, 0.0, 0.1],   # Rotate 0.1 rad yaw
    'gripper_closedness': [0.8],         # Nearly closed
    'terminate_episode': [0]              # Continue
}
```

## 🔧 Part 2: Installing OpenVLA

### Prerequisites

```bash
# Create conda environment
conda create -n openvla python=3.10
conda activate openvla

# Install PyTorch (CUDA 12.1)
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121

# Install transformers
pip install transformers accelerate sentencepiece
```

### Clone and Install OpenVLA

```bash
git clone https://github.com/openvla/openvla.git
cd openvla
pip install -e .

# Download pre-trained weights
python scripts/download_model.py --model openvla-7b
```

## 🎯 Part 3: Running Inference

### Basic Inference Script

```python
import torch
from openvla import OpenVLA
from PIL import Image
import numpy as np

# Load model
model = OpenVLA.from_pretrained(
    "openvla/openvla-7b",
    torch_dtype=torch.bfloat16,
    device_map="auto"
)

# Load image (robot's view)
image = Image.open("robot_view.jpg")

# Language instruction
instruction = "pick up the red cup"

# Run inference
with torch.no_grad():
    action = model.predict_action(
        image=image,
        instruction=instruction,
        unnormalize=True
    )

print(f"Predicted action: {action}")
# Output: {'world_vector': [0.12, -0.05, -0.08], ...}
```

### Integration with Robot

```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image
from std_msgs.msg import String
from geometry_msgs.msg import Twist
from cv_bridge import CvBridge

class VLAControlNode(Node):
    def __init__(self):
        super().__init__('vla_control')

        # Load OpenVLA
        self.model = OpenVLA.from_pretrained("openvla/openvla-7b")

        # Subscribers
        self.image_sub = self.create_subscription(
            Image, '/camera/image', self.image_callback, 10
        )
        self.command_sub = self.create_subscription(
            String, '/language_command', self.command_callback, 10
        )

        # Publisher
        self.action_pub = self.create_publisher(
            Twist, '/robot/action', 10
        )

        self.bridge = CvBridge()
        self.current_image = None
        self.current_command = None

    def image_callback(self, msg):
        self.current_image = self.bridge.imgmsg_to_cv2(msg, "rgb8")

    def command_callback(self, msg):
        self.current_command = msg.data
        self.execute_vla()

    def execute_vla(self):
        if self.current_image is None or self.current_command is None:
            return

        # Convert to PIL
        image = Image.fromarray(self.current_image)

        # VLA inference
        action = self.model.predict_action(
            image=image,
            instruction=self.current_command
        )

        # Publish action
        twist = Twist()
        twist.linear.x = action['world_vector'][0]
        twist.linear.y = action['world_vector'][1]
        twist.linear.z = action['world_vector'][2]
        self.action_pub.publish(twist)


def main():
    rclpy.init()
    node = VLAControlNode()
    rclpy.spin(node)
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

## 📊 Part 4: Collecting Demonstration Data

### Data Format

VLA models train on **robot demonstrations**:

```python
# Single demonstration
demo = {
    'observations': {
        'image': np.array([...]),  # Shape: (T, H, W, 3)
        'state': np.array([...])   # Shape: (T, state_dim)
    },
    'actions': np.array([...]),    # Shape: (T, action_dim)
    'language': "pick up the red block"
}
```

### Recording with ROS 2

```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image, JointState
import pickle

class DemoRecorder(Node):
    def __init__(self):
        super().__init__('demo_recorder')

        self.images = []
        self.actions = []
        self.recording = False

        self.image_sub = self.create_subscription(
            Image, '/camera/image', self.image_callback, 10
        )
        self.joint_sub = self.create_subscription(
            JointState, '/joint_states', self.joint_callback, 10
        )

    def image_callback(self, msg):
        if self.recording:
            image = bridge.imgmsg_to_cv2(msg, "rgb8")
            self.images.append(image)

    def joint_callback(self, msg):
        if self.recording:
            action = list(msg.position)
            self.actions.append(action)

    def start_recording(self, instruction):
        self.recording = True
        self.instruction = instruction
        self.images = []
        self.actions = []

    def stop_recording(self):
        self.recording = False

        demo = {
            'observations': {'image': np.array(self.images)},
            'actions': np.array(self.actions),
            'language': self.instruction
        }

        with open(f'demo_{len(self.images)}.pkl', 'wb') as f:
            pickle.dump(demo, f)

        print(f"Saved demo: {len(self.images)} frames")
```

## 🎯 Week 10 Capstone

**Objective:** Run OpenVLA on 5 manipulation tasks in simulation.

**Tasks:**
1. "Pick up the blue cube"
2. "Place the red cylinder in the box"
3. "Push the yellow ball to the right"
4. "Stack two blocks"
5. "Open the drawer"

**Requirements:**
- OpenVLA installed and running
- Isaac Sim or Gazebo environment
- >60% success rate on 5 tasks
- Execution video

## 📚 Resources

- [RT-1 Paper](https://arxiv.org/abs/2212.06817)
- [RT-2 Paper](https://arxiv.org/abs/2307.15818)
- [OpenVLA GitHub](https://github.com/openvla/openvla)

## ✅ Week 10 Checklist

- [ ] Understand VLA architecture
- [ ] Installed OpenVLA
- [ ] Ran inference on sample tasks
- [ ] Integrated with ROS 2
- [ ] Collected demonstration data
- [ ] Completed 5-task capstone

## 🚦 Navigation

<div style={{display: 'flex', justifyContent: 'space-between', marginTop: '3rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

<div>
**Previous**: [Module 4 Overview](./overview.md)
</div>

<div>
**Next**: [Week 11: VLA Training →](./week11.md)
</div>

</div>
