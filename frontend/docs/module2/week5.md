---
sidebar_position: 3
title: Week 5 - Unity for Robotics
description: Leverage Unity's photorealistic rendering and ML-Agents for vision-based robot training
---

# Week 5: Unity for Robotics

<div style={{backgroundColor: '#0B202B', padding: '2rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

## This Week's Mission

Move beyond traditional robotics simulation into game engine territory. Unity offers photorealistic rendering, GPU acceleration, and integrated machine learning - perfect for vision-based robot learning and synthetic dataset generation.

</div>

## 📋 Weekly Overview

```mermaid
gantt
    title Week 5 Learning Path
    dateFormat  HH:mm
    axisFormat %H:%M

    section Day 1-2
    Unity Installation & Basics    :active, 00:00, 4h
    Unity Robotics Hub Setup      :active, 04:00, 3h

    section Day 3-4
    URDF Import & Physics         :active, 07:00, 5h
    ROS 2 Message Passing        :active, 12:00, 3h

    section Day 5-7
    ML-Agents Integration        :active, 15:00, 5h
    Vision-Based Control         :active, 20:00, 5h
```

## 🎮 Part 1: Unity Installation for Robotics

### Why Unity for Robotics?

```mermaid
graph TB
    A[Unity Advantages] --> B[Photorealistic Graphics<br/>HDRP Rendering]
    A --> C[GPU Acceleration<br/>PhysX on CUDA]
    A --> D[ML-Agents Toolkit<br/>RL Training]
    A --> E[Large Asset Store<br/>Environments & Models]

    style A fill:#6DDAF1,stroke:#0B202B,color:#0B202B
```

### Installing Unity 2021.3 LTS

```bash
# Download Unity Hub (Linux)
wget https://public-cdn.cloud.unity3d.com/hub/prod/UnityHub.AppImage
chmod +x UnityHub.AppImage
./UnityHub.AppImage

# Or use snap
sudo snap install unity-hub --classic
```

**In Unity Hub:**
1. **Installs** → **Add** → Select **2021.3 LTS** (latest patch)
2. **Modules** to select:
   - Linux Build Support (if on Linux)
   - Documentation
   - Language packs (optional)

**Disk Space:** ~8 GB for Unity + modules

### Creating Robotics Project

1. **New Project** → **3D (HDRP)** for photorealistic rendering
2. **Project Name:** `RoboticsSimulation`
3. **Location:** `~/UnityProjects/RoboticsSimulation`

### Installing Unity Robotics Hub

**Package Manager (Window → Package Manager):**

1. **Add package from git URL:**
   ```
   https://github.com/Unity-Technologies/ROS-TCP-Connector.git?path=/com.unity.robotics.ros-tcp-connector
   ```

2. **Add second package:**
   ```
   https://github.com/Unity-Technologies/URDF-Importer.git?path=/com.unity.robotics.urdf-importer
   ```

3. **Verify installation:**
   - Check **Robotics** menu in Unity toolbar
   - Should see **ROS Settings**, **URDF Importer**

## 🔌 Part 2: ROS 2 Unity Bridge

### Architecture

```mermaid
sequenceDiagram
    participant Unity
    participant TCP Endpoint
    participant ROS2 Node

    Unity->>TCP Endpoint: Send sensor data (JSON)
    TCP Endpoint->>ROS2 Node: Convert to ROS msg
    ROS2 Node->>ROS2 Node: Process data
    ROS2 Node->>TCP Endpoint: Send cmd_vel
    TCP Endpoint->>Unity: Apply motor commands
```

### ROS TCP Endpoint Setup

**Install Python Package:**

```bash
# Create virtual environment
cd ~/ros2_ws/src
python3 -m venv unity_bridge_env
source unity_bridge_env/bin/activate

# Install ROS TCP Endpoint
pip install rospkg
git clone https://github.com/Unity-Technologies/ROS-TCP-Endpoint
cd ROS-TCP-Endpoint
pip install -r requirements.txt

# Create ROS 2 package
cd ~/ros2_ws/src
ros2 pkg create unity_ros_bridge --build-type ament_python
```

**Endpoint Server Script:**

Create `src/unity_ros_bridge/unity_ros_bridge/tcp_server.py`:

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from ros_tcp_endpoint import TcpServer, RosPublisher, RosSubscriber
from geometry_msgs.msg import Twist
from sensor_msgs.msg import Image


class UnityBridgeServer(Node):
    """
    TCP server bridging Unity and ROS 2.
    """

    def __init__(self):
        super().__init__('unity_bridge_server')

        # TCP server configuration
        self.declare_parameter('tcp_ip', '0.0.0.0')
        self.declare_parameter('tcp_port', 10000)

        tcp_ip = self.get_parameter('tcp_ip').value
        tcp_port = self.get_parameter('tcp_port').value

        # Start TCP server
        self.server = TcpServer(tcp_ip, tcp_port)

        # Register ROS topics
        self.server.start({
            'cmd_vel': RosSubscriber('cmd_vel', Twist, self),
            'camera_image': RosPublisher('camera/image_raw', Image, self)
        })

        self.get_logger().info(
            f'Unity bridge server started on {tcp_ip}:{tcp_port}'
        )


def main():
    rclpy.init()
    node = UnityBridgeServer()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

**Launch Server:**

```bash
cd ~/ros2_ws
colcon build --packages-select unity_ros_bridge
source install/setup.bash
ros2 run unity_ros_bridge tcp_server
```

### Unity ROS Settings

**In Unity: Robotics → ROS Settings**

```
ROS IP Address: 127.0.0.1  (localhost if on same machine)
ROS Port: 10000
Protocol: ROS2
```

**Test Connection:**

```csharp
// Create GameObject with this script
using UnityEngine;
using Unity.Robotics.ROSTCPConnector;

public class ROSConnectionTest : MonoBehaviour
{
    void Start()
    {
        ROSConnection.GetOrCreateInstance().Connect();
        Debug.Log("Connected to ROS!");
    }
}
```

## 🤖 Part 3: Importing URDF Models

### Using URDF Importer

**Robotics → URDF Importer**

1. **Select URDF file** (from Week 4 Gazebo robot)
2. **Import Settings:**
   - Axis Type: `Y Axis`
   - Mesh Decomposer: `VHACD` (for complex meshes)

**Generated Hierarchy:**
```
mobile_robot
├── base_link
├── left_front_wheel
├── right_front_wheel
├── camera_link
└── lidar_link
```

### Configuring Physics

**ArticulationBody Component** (Unity's robot joint system):

```csharp
// Attach to wheel links
using UnityEngine;

[RequireComponent(typeof(ArticulationBody))]
public class WheelController : MonoBehaviour
{
    private ArticulationBody articulationBody;

    public float maxVelocity = 10f;  // rad/s
    public float maxTorque = 100f;   // Nm

    void Start()
    {
        articulationBody = GetComponent<ArticulationBody>();

        // Configure as revolute joint
        articulationBody.jointType = ArticulationJointType.RevoluteJoint;
        articulationBody.xDrive = new ArticulationDrive
        {
            stiffness = 10000f,
            damping = 1000f,
            forceLimit = maxTorque
        };
    }

    public void SetWheelVelocity(float velocity)
    {
        var drive = articulationBody.xDrive;
        drive.targetVelocity = velocity * Mathf.Rad2Deg;
        articulationBody.xDrive = drive;
    }
}
```

### Differential Drive Controller

```csharp
using UnityEngine;
using Unity.Robotics.ROSTCPConnector;
using RosMessageTypes.Geometry;

public class DifferentialDrive : MonoBehaviour
{
    public WheelController leftWheel;
    public WheelController rightWheel;
    public float wheelSeparation = 0.5f;  // meters
    public float wheelRadius = 0.1f;      // meters

    private ROSConnection ros;

    void Start()
    {
        ros = ROSConnection.GetOrCreateInstance();
        ros.Subscribe<TwistMsg>("cmd_vel", ApplyTwist);
    }

    void ApplyTwist(TwistMsg twist)
    {
        // Convert twist to wheel velocities
        float linear = (float)twist.linear.x;
        float angular = (float)twist.angular.z;

        float leftVelocity = (linear - angular * wheelSeparation / 2) / wheelRadius;
        float rightVelocity = (linear + angular * wheelSeparation / 2) / wheelRadius;

        leftWheel.SetWheelVelocity(leftVelocity);
        rightWheel.SetWheelVelocity(rightVelocity);
    }
}
```

## 📷 Part 4: Camera and Sensor Simulation

### RGB Camera Publisher

```csharp
using UnityEngine;
using Unity.Robotics.ROSTCPConnector;
using RosMessageTypes.Sensor;

[RequireComponent(typeof(Camera))]
public class CameraPublisher : MonoBehaviour
{
    public string topicName = "camera/image_raw";
    public int publishRate = 30;  // Hz

    private ROSConnection ros;
    private Camera sensorCamera;
    private RenderTexture renderTexture;
    private Texture2D texture2D;

    private float publishInterval;
    private float timeSinceLastPublish;

    void Start()
    {
        ros = ROSConnection.GetOrCreateInstance();
        sensorCamera = GetComponent<Camera>();

        publishInterval = 1.0f / publishRate;

        // Create render texture
        renderTexture = new RenderTexture(640, 480, 24);
        sensorCamera.targetTexture = renderTexture;

        texture2D = new Texture2D(640, 480, TextureFormat.RGB24, false);
    }

    void Update()
    {
        timeSinceLastPublish += Time.deltaTime;

        if (timeSinceLastPublish >= publishInterval)
        {
            PublishImage();
            timeSinceLastPublish = 0;
        }
    }

    void PublishImage()
    {
        // Render to texture
        RenderTexture.active = renderTexture;
        texture2D.ReadPixels(new Rect(0, 0, 640, 480), 0, 0);
        texture2D.Apply();

        // Convert to ROS message
        ImageMsg msg = new ImageMsg
        {
            header = new RosMessageTypes.Std.HeaderMsg
            {
                stamp = new RosMessageTypes.BuiltinInterfaces.TimeMsg
                {
                    sec = (int)Time.time,
                    nanosec = (uint)((Time.time % 1) * 1e9)
                },
                frame_id = "camera_link"
            },
            height = 480,
            width = 640,
            encoding = "rgb8",
            step = 640 * 3,
            data = texture2D.GetRawTextureData()
        };

        ros.Publish(topicName, msg);
    }
}
```

### Depth Camera (Simulated LiDAR)

```csharp
using UnityEngine;
using Unity.Robotics.ROSTCPConnector;
using RosMessageTypes.Sensor;

public class DepthCameraPublisher : MonoBehaviour
{
    public string topicName = "depth/image";
    public int width = 640;
    public int height = 480;

    private Camera depthCamera;
    private RenderTexture depthTexture;

    void Start()
    {
        // Create depth camera
        depthCamera = gameObject.AddComponent<Camera>();
        depthCamera.depthTextureMode = DepthTextureMode.Depth;

        depthTexture = new RenderTexture(width, height, 24, RenderTextureFormat.Depth);
        depthCamera.targetTexture = depthTexture;

        // Configure shader for depth extraction
        depthCamera.SetReplacementShader(Shader.Find("Custom/DepthShader"), "");
    }

    // Publish depth data similar to RGB camera
}
```

## 🧠 Part 5: ML-Agents Integration

### Installing ML-Agents

```bash
# Install Python package
pip install mlagents

# In Unity Package Manager
# Add package from git URL:
# com.unity.ml-agents
```

### Simple RL Agent Example

**Goal: Robot learns to navigate to target**

```csharp
using UnityEngine;
using Unity.MLAgents;
using Unity.MLAgents.Sensors;
using Unity.MLAgents.Actuators;

public class NavigationAgent : Agent
{
    public Transform target;
    public float moveSpeed = 5f;
    public float rotateSpeed = 100f;

    private Rigidbody rb;

    public override void Initialize()
    {
        rb = GetComponent<Rigidbody>();
    }

    public override void OnEpisodeBegin()
    {
        // Reset position
        transform.localPosition = new Vector3(
            Random.Range(-5f, 5f), 0.5f, Random.Range(-5f, 5f)
        );

        // Reset target
        target.localPosition = new Vector3(
            Random.Range(-5f, 5f), 0.5f, Random.Range(-5f, 5f)
        );

        rb.velocity = Vector3.zero;
        rb.angularVelocity = Vector3.zero;
    }

    public override void CollectObservations(VectorSensor sensor)
    {
        // Agent position
        sensor.AddObservation(transform.localPosition);

        // Agent rotation
        sensor.AddObservation(transform.localRotation);

        // Target position (relative)
        sensor.AddObservation(target.localPosition - transform.localPosition);

        // Agent velocity
        sensor.AddObservation(rb.velocity);
    }

    public override void OnActionReceived(ActionBuffers actions)
    {
        // Get actions
        float moveForward = actions.ContinuousActions[0];
        float rotate = actions.ContinuousActions[1];

        // Apply movement
        rb.MovePosition(
            transform.position + transform.forward * moveForward * moveSpeed * Time.fixedDeltaTime
        );

        transform.Rotate(0, rotate * rotateSpeed * Time.fixedDeltaTime, 0);

        // Calculate reward
        float distanceToTarget = Vector3.Distance(transform.localPosition, target.localPosition);

        // Reward for getting closer
        AddReward(-distanceToTarget * 0.001f);

        // Check if reached target
        if (distanceToTarget < 1.5f)
        {
            SetReward(1.0f);
            EndEpisode();
        }

        // Penalty for falling off
        if (transform.localPosition.y < 0)
        {
            SetReward(-1.0f);
            EndEpisode();
        }
    }

    public override void Heuristic(in ActionBuffers actionsOut)
    {
        // Manual control for testing
        var continuousActions = actionsOut.ContinuousActions;
        continuousActions[0] = Input.GetAxis("Vertical");
        continuousActions[1] = Input.GetAxis("Horizontal");
    }

    void OnCollisionEnter(Collision collision)
    {
        if (collision.gameObject.CompareTag("Target"))
        {
            SetReward(1.0f);
            EndEpisode();
        }
        else if (collision.gameObject.CompareTag("Wall"))
        {
            SetReward(-0.1f);
        }
    }
}
```

### Training Configuration

Create `config/navigation_config.yaml`:

```yaml
behaviors:
  NavigationAgent:
    trainer_type: ppo
    hyperparameters:
      batch_size: 128
      buffer_size: 2048
      learning_rate: 0.0003
      beta: 0.005
      epsilon: 0.2
      lambd: 0.95
      num_epoch: 3
      learning_rate_schedule: linear

    network_settings:
      normalize: false
      hidden_units: 128
      num_layers: 2
      vis_encode_type: simple

    reward_signals:
      extrinsic:
        gamma: 0.99
        strength: 1.0

    max_steps: 500000
    time_horizon: 64
    summary_freq: 10000
```

**Train Agent:**

```bash
mlagents-learn config/navigation_config.yaml --run-id=navigation_v1

# In Unity: Press Play button
```

## 🎨 Part 6: Photorealistic Environments

### HDRP Lighting Setup

**Create Realistic Warehouse:**

1. **Lighting → Baked Global Illumination**
   - Mixed Lighting Mode
   - Progressive GPU lightmapper

2. **Post-Processing:**
   - Ambient Occlusion
   - Bloom
   - Motion Blur
   - Depth of Field (for camera realism)

3. **Materials:**
   - Use HDRP/Lit shader
   - Add normal maps for detail
   - Configure metallic/smoothness

### Importing Asset Store Models

**Unity Asset Store** (free warehouse assets):
- "Warehouse - Modular" by Ferocious Industries
- "Industrial Props Pack" by Forst

**Import Steps:**
1. Window → Asset Store
2. Search "warehouse" → Download
3. Import into project
4. Drag into scene

## 🧪 Part 7: Synthetic Dataset Generation

### Automated Data Collection

```csharp
using UnityEngine;
using System.IO;

public class DatasetGenerator : MonoBehaviour
{
    public Camera dataCamera;
    public int imagesToCapture = 1000;
    public string savePath = "Assets/Datasets/";

    private int captureCount = 0;

    void Start()
    {
        InvokeRepeating("CaptureFrame", 1f, 0.1f);  // 10 Hz
    }

    void CaptureFrame()
    {
        if (captureCount >= imagesToCapture)
        {
            CancelInvoke("CaptureFrame");
            Debug.Log("Dataset generation complete!");
            return;
        }

        // Randomize robot and objects
        RandomizeScene();

        // Capture image
        RenderTexture rt = new RenderTexture(1920, 1080, 24);
        dataCamera.targetTexture = rt;
        Texture2D screenshot = new Texture2D(1920, 1080, TextureFormat.RGB24, false);

        dataCamera.Render();

        RenderTexture.active = rt;
        screenshot.ReadPixels(new Rect(0, 0, 1920, 1080), 0, 0);
        screenshot.Apply();

        // Save to disk
        byte[] bytes = screenshot.EncodeToPNG();
        string filename = $"{savePath}image_{captureCount:D5}.png";
        File.WriteAllBytes(filename, bytes);

        // Save corresponding labels (bounding boxes, etc.)
        SaveLabels(filename.Replace(".png", ".json"));

        captureCount++;
        Destroy(rt);
    }

    void RandomizeScene()
    {
        // Domain randomization
        // - Randomize lighting
        // - Randomize textures
        // - Randomize object positions
    }

    void SaveLabels(string path)
    {
        // Save object bounding boxes, segmentation masks, etc.
    }
}
```

## 🎯 Week 5 Capstone: Vision-Based Manipulation

**Objective**: Train robot arm to pick objects using vision.

### Requirements

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

1. **Unity Scene:**
   - Table with 5-10 objects (cubes, cylinders)
   - Robot arm with gripper (3-5 DOF)
   - Overhead RGB-D camera

2. **ML-Agents Training:**
   - Agent observes camera image
   - Actions: joint positions/velocities
   - Reward: successful grasps

3. **ROS 2 Integration:**
   - Publish camera feed to ROS 2
   - Receive target object from ROS 2
   - Execute grasp based on trained policy

4. **Deliverables:**
   - Unity project files
   - Trained ML model (.onnx)
   - Demo video (robot picking 5 objects)
   - Performance metrics (grasp success rate)

</div>

### Grading Rubric

- Unity scene quality (15%)
- Robot arm physics (20%)
- Camera integration (15%)
- ML training results (30%)
- ROS 2 bridge functionality (20%)

## 📚 Additional Resources

- [Unity Robotics Hub GitHub](https://github.com/Unity-Technologies/Unity-Robotics-Hub)
- [ML-Agents Documentation](https://github.com/Unity-Technologies/ml-agents)
- [Unity Learn: Robotics Tutorials](https://learn.unity.com/course/unity-robotics-hub)

## ✅ Week 5 Checklist

- [ ] Unity 2021.3 LTS installed
- [ ] Unity Robotics Hub packages imported
- [ ] ROS 2 TCP bridge working
- [ ] URDF robot imported to Unity
- [ ] Camera publishing to ROS 2
- [ ] ML-Agents trained basic policy
- [ ] Completed vision-based manipulation capstone

## 🚦 Navigation

<div style={{display: 'flex', justifyContent: 'space-between', marginTop: '3rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

<div>
**Previous**: [Week 4: Gazebo Basics](./week4.md)
</div>

<div>
**Next**: [Week 6: Digital Twins →](./week6.md)
</div>

</div>
