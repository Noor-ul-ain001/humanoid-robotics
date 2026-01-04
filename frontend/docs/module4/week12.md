---
sidebar_position: 4
title: Week 12 - VLA Deployment & Optimization
description: Deploy fine-tuned VLA to physical robots with real-time inference and safety constraints
---

# Week 12: VLA Deployment

<div style={{backgroundColor: '#0B202B', padding: '2rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

## This Week's Mission

Take your trained VLA model from research to production. Optimize for real-time inference, integrate with robot controllers, and implement safety mechanisms for physical deployment.

</div>

## ⚡ Part 1: Inference Optimization

### Model Quantization

```python
from transformers import AutoModel
import torch

# Load fine-tuned model
model = OpenVLA.from_pretrained("./openvla-finetuned-lora")

# Quantize to INT8
quantized_model = torch.quantization.quantize_dynamic(
    model,
    {torch.nn.Linear},
    dtype=torch.qint8
)

# Test inference speed
import time

start = time.time()
action = quantized_model.predict_action(image, instruction)
latency = time.time() - start

print(f"Inference latency: {latency*1000:.2f}ms")
# Target: &lt;200ms for real-time control
```

### TensorRT Acceleration

```bash
# Convert to ONNX
python -m transformers.onnx \
  --model=./openvla-finetuned-lora \
  --feature=image-classification \
  openvla.onnx

# Optimize with TensorRT
trtexec --onnx=openvla.onnx \
  --saveEngine=openvla.trt \
  --fp16
```

## 🤖 Part 2: Robot Controller Integration

### ROS 2 Action Server

```python
import rclpy
from rclpy.action import ActionServer
from rclpy.node import Node
from manipulation_msgs.action import ExecuteVLA

class VLAActionServer(Node):
    def __init__(self):
        super().__init__('vla_action_server')

        # Load model
        self.model = OpenVLA.from_pretrained("./openvla-quantized")

        # Action server
        self._action_server = ActionServer(
            self,
            ExecuteVLA,
            'execute_vla_task',
            self.execute_callback
        )

    async def execute_callback(self, goal_handle):
        """Execute VLA-guided task."""

        instruction = goal_handle.request.instruction
        self.get_logger().info(f'Executing: {instruction}')

        # Get camera image
        image = self.get_latest_image()

        # VLA inference loop
        while not self.task_complete():
            # Predict action
            action = self.model.predict_action(
                image=image,
                instruction=instruction
            )

            # Send to robot controller
            self.send_action_to_robot(action)

            # Feedback
            feedback = ExecuteVLA.Feedback()
            feedback.progress = self.get_task_progress()
            goal_handle.publish_feedback(feedback)

            # Check for cancellation
            if goal_handle.is_cancel_requested:
                goal_handle.canceled()
                return ExecuteVLA.Result(success=False)

            # Get next image
            image = self.get_latest_image()

        # Success
        goal_handle.succeed()
        return ExecuteVLA.Result(success=True)
```

## 🛡️ Part 3: Safety Mechanisms

### Action Filtering

```python
class SafetyFilter:
    """Filter unsafe VLA actions."""

    def __init__(self):
        self.max_velocity = 0.5  # m/s
        self.max_force = 10.0    # N
        self.workspace_bounds = {
            'x': (-0.5, 0.5),
            'y': (-0.5, 0.5),
            'z': (0.0, 0.8)
        }

    def filter_action(self, action, current_state):
        """Check and clip action to safe limits."""

        # Velocity limit
        velocity = np.linalg.norm(action['world_vector'])
        if velocity > self.max_velocity:
            action['world_vector'] *= self.max_velocity / velocity

        # Workspace bounds
        predicted_pos = current_state['position'] + action['world_vector']
        for axis in ['x', 'y', 'z']:
            idx = {'x': 0, 'y': 1, 'z': 2}[axis]
            predicted_pos[idx] = np.clip(
                predicted_pos[idx],
                self.workspace_bounds[axis][0],
                self.workspace_bounds[axis][1]
            )

        return action

# Usage
safety = SafetyFilter()
safe_action = safety.filter_action(vla_action, current_state)
```

### Emergency Stop

```python
class EmergencyStop(Node):
    def __init__(self):
        super().__init__('emergency_stop')

        # Subscribers
        self.force_sub = self.create_subscription(
            WrenchStamped,
            '/force_torque',
            self.force_callback,
            10
        )

        # Publisher
        self.stop_pub = self.create_publisher(
            Bool,
            '/emergency_stop',
            10
        )

        self.force_threshold = 20.0  # N

    def force_callback(self, msg):
        """Monitor force and trigger E-stop."""

        force_magnitude = np.linalg.norm([
            msg.wrench.force.x,
            msg.wrench.force.y,
            msg.wrench.force.z
        ])

        if force_magnitude > self.force_threshold:
            self.get_logger().error(f'E-STOP: Force {force_magnitude:.1f}N')

            stop_msg = Bool()
            stop_msg.data = True
            self.stop_pub.publish(stop_msg)
```

## 🎯 Week 12 Capstone: Language-Controlled Mobile Manipulator

**Objective:** Deploy VLA to complete mobile manipulator performing household tasks.

### System Architecture

```mermaid
graph TB
    A[User Speech] --> B[Speech-to-Text]
    B --> C[VLA Model]
    D[Camera Feed] --> C

    C --> E[Navigation Actions]
    C --> F[Manipulation Actions]

    E --> G[Nav2 Stack]
    F --> H[MoveIt2]

    G --> I[Mobile Base]
    H --> J[Robot Arm]

    style C fill:#6DDAF1,stroke:#0B202B,color:#0B202B
```

### Requirements

1. **Hardware:**
   - Mobile base with lidar
   - 6-DOF robot arm
   - RGB-D camera
   - Jetson Orin or RTX GPU

2. **Tasks (must complete 3/5):**
   - "Go to the kitchen table"
   - "Pick up the red mug"
   - "Place it on the counter"
   - "Find the blue book"
   - "Bring it to me"

3. **Performance:**
   - &lt;500ms VLA inference
   - >80% task success rate
   - Zero safety violations

4. **Deliverables:**
   - Deployment code
   - Demo video (5 tasks)
   - Performance report
   - Safety analysis

### Grading Rubric

- VLA integration (25%)
- Inference speed (&lt;500ms: 20%)
- Task success rate (>80%: 30%)
- Safety mechanisms (15%)
- Documentation (10%)

## 📚 Resources

- [OpenVLA Deployment Guide](https://openvla.github.io/deployment)
- [TensorRT Documentation](https://docs.nvidia.com/deeplearning/tensorrt/)
- [ROS 2 Control](https://control.ros.org/)

## ✅ Week 12 Checklist

- [ ] Optimized model inference (&lt;500ms)
- [ ] Integrated with robot controller
- [ ] Implemented safety filters
- [ ] Deployed to physical/sim robot
- [ ] Completed capstone (>80% success)

## 🚦 Navigation

<div style={{display: 'flex', justifyContent: 'space-between', marginTop: '3rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

<div>
**Previous**: [Week 11: VLA Training](./week11.md)
</div>

<div>
**Next**: [Course Capstone Project →](../capstone.md)
</div>

</div>

---

<div style={{textAlign: 'center', marginTop: '2rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '1px solid #6DDAF1'}}>

**Module 4 Complete! Course Finished!**

You've mastered the entire Physical AI stack. Time for the final capstone project.

🎓 **Congratulations on completing all 4 modules!**

</div>
