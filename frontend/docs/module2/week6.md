---
sidebar_position: 4
title: Week 6 - Digital Twin Implementation
description: Build bidirectional sim-to-real systems with state synchronization and validation
---

# Week 6: Digital Twin Implementation

<div style={{backgroundColor: '#0B202B', padding: '2rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

## This Week's Mission

Bridge the gap between simulation and reality. Create a digital twin system where virtual and physical robots share state in real-time, enabling safer development, validation, and predictive analytics.

</div>

## 📋 Weekly Overview

```mermaid
gantt
    title Week 6 Learning Path
    dateFormat  HH:mm
    axisFormat %H:%M

    section Day 1-2
    Digital Twin Concepts        :active, 00:00, 3h
    State Synchronization       :active, 03:00, 4h

    section Day 3-4
    Domain Randomization        :active, 07:00, 4h
    Sim-to-Real Transfer       :active, 11:00, 4h

    section Day 5-7
    Validation Metrics         :active, 15:00, 3h
    Complete Digital Twin      :active, 18:00, 8h
```

## 🔄 Part 1: Digital Twin Architecture

### What is a Digital Twin?

A **digital twin** is a virtual replica of a physical system that:
- Synchronizes state bidirectionally (sim ↔ real)
- Predicts physical system behavior
- Enables safe testing of new behaviors
- Provides analytics and diagnostics

```mermaid
graph TB
    A[Physical Robot] <-->|State Sync| B[Digital Twin]
    B --> C[Predictive Modeling]
    B --> D[Virtual Testing]
    B --> E[Analytics Dashboard]

    F[Sensors] --> A
    G[Actuators] <-- A

    C --> H{Safe?}
    H -->|Yes| I[Deploy to Physical]
    H -->|No| J[Iterate in Sim]

    style B fill:#6DDAF1,stroke:#0B202B,color:#0B202B
```

### Types of Digital Twins

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

| Type | Sync Direction | Use Case |
|------|----------------|----------|
| **Monitoring** | Real → Sim | Visualization, diagnostics |
| **Predictive** | Real → Sim → Predictions | Failure prediction, maintenance |
| **Bidirectional** | Real ↔ Sim | Development, testing |
| **Virtual Commissioning** | Sim only | Pre-deployment validation |

</div>

## 📡 Part 2: State Synchronization

### Data to Synchronize

**Robot State:**
- Joint positions/velocities
- End-effector pose
- Sensor readings (cameras, LiDAR, IMU)
- Battery level, temperature
- Error states

**Environment State:**
- Object positions/orientations
- Dynamic obstacles
- Lighting conditions
- Physics parameters

### Synchronization Node (ROS 2)

Create `digital_twin_sync.py`:

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from sensor_msgs.msg import JointState
from geometry_msgs.msg import PoseStamped
from std_msgs.msg import Float32, String
import json
import socket


class DigitalTwinSync(Node):
    """
    Synchronizes state between physical robot and simulation.
    """

    def __init__(self):
        super().__init__('digital_twin_sync')

        # Parameters
        self.declare_parameter('sync_rate', 50.0)  # Hz
        self.declare_parameter('sim_address', '127.0.0.1')
        self.declare_parameter('sim_port', 11000)

        rate = self.get_parameter('sync_rate').value
        sim_addr = self.get_parameter('sim_address').value
        sim_port = self.get_parameter('sim_port').value

        # Subscribers (from physical robot)
        self.joint_sub = self.create_subscription(
            JointState,
            '/robot/joint_states',
            self.joint_callback,
            10
        )

        self.pose_sub = self.create_subscription(
            PoseStamped,
            '/robot/end_effector_pose',
            self.pose_callback,
            10
        )

        self.battery_sub = self.create_subscription(
            Float32,
            '/robot/battery_voltage',
            self.battery_callback,
            10
        )

        # Publishers (to physical robot from sim)
        self.cmd_pub = self.create_publisher(
            JointState,
            '/robot/joint_commands',
            10
        )

        # UDP socket for simulation communication
        self.sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        self.sim_address = (sim_addr, sim_port)

        # State storage
        self.robot_state = {
            'joints': {},
            'pose': {},
            'battery': 0.0,
            'timestamp': 0.0
        }

        # Sync timer
        self.timer = self.create_timer(1.0 / rate, self.sync_callback)

        self.get_logger().info(
            f'Digital twin sync started at {rate} Hz to {sim_addr}:{sim_port}'
        )

    def joint_callback(self, msg):
        """Update joint state from physical robot."""
        self.robot_state['joints'] = {
            'names': list(msg.name),
            'positions': list(msg.position),
            'velocities': list(msg.velocity)
        }
        self.robot_state['timestamp'] = self.get_clock().now().nanoseconds / 1e9

    def pose_callback(self, msg):
        """Update end-effector pose."""
        self.robot_state['pose'] = {
            'position': {
                'x': msg.pose.position.x,
                'y': msg.pose.position.y,
                'z': msg.pose.position.z
            },
            'orientation': {
                'x': msg.pose.orientation.x,
                'y': msg.pose.orientation.y,
                'z': msg.pose.orientation.z,
                'w': msg.pose.orientation.w
            }
        }

    def battery_callback(self, msg):
        """Update battery voltage."""
        self.robot_state['battery'] = msg.data

    def sync_callback(self):
        """Send state to simulation."""
        try:
            # Serialize state to JSON
            state_json = json.dumps(self.robot_state).encode('utf-8')

            # Send to simulation
            self.sock.sendto(state_json, self.sim_address)

            # Receive commands from simulation (non-blocking)
            self.sock.settimeout(0.001)
            try:
                data, addr = self.sock.recvfrom(4096)
                sim_commands = json.loads(data.decode('utf-8'))

                # Apply commands from simulation
                if 'joint_commands' in sim_commands:
                    self.apply_sim_commands(sim_commands['joint_commands'])

            except socket.timeout:
                pass  # No data from sim this cycle

        except Exception as e:
            self.get_logger().error(f'Sync error: {e}')

    def apply_sim_commands(self, commands):
        """Apply commands received from simulation to physical robot."""
        msg = JointState()
        msg.name = commands['names']
        msg.position = commands['positions']
        msg.header.stamp = self.get_clock().now().to_msg()

        self.cmd_pub.publish(msg)


def main():
    rclpy.init()
    node = DigitalTwinSync()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

### Unity Receiver Script

```csharp
using UnityEngine;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using Newtonsoft.Json;

public class DigitalTwinReceiver : MonoBehaviour
{
    public int listenPort = 11000;
    public ArticulationBody[] robotJoints;

    private UdpClient udpClient;
    private Thread receiveThread;
    private RobotState latestState;

    [System.Serializable]
    public class RobotState
    {
        public JointData joints;
        public PoseData pose;
        public float battery;
        public float timestamp;
    }

    [System.Serializable]
    public class JointData
    {
        public string[] names;
        public float[] positions;
        public float[] velocities;
    }

    [System.Serializable]
    public class PoseData
    {
        public Vector3Data position;
        public QuaternionData orientation;
    }

    void Start()
    {
        udpClient = new UdpClient(listenPort);
        receiveThread = new Thread(new ThreadStart(ReceiveData));
        receiveThread.IsBackground = true;
        receiveThread.Start();

        Debug.Log($"Listening for robot state on port {listenPort}");
    }

    void ReceiveData()
    {
        while (true)
        {
            try
            {
                IPEndPoint remoteEP = new IPEndPoint(IPAddress.Any, listenPort);
                byte[] data = udpClient.Receive(ref remoteEP);
                string json = Encoding.UTF8.GetString(data);

                latestState = JsonConvert.DeserializeObject<RobotState>(json);
            }
            catch (System.Exception e)
            {
                Debug.LogError($"UDP receive error: {e.Message}");
            }
        }
    }

    void Update()
    {
        if (latestState != null && latestState.joints != null)
        {
            ApplyJointState(latestState.joints);
        }
    }

    void ApplyJointState(JointData joints)
    {
        for (int i = 0; i < robotJoints.Length && i < joints.positions.Length; i++)
        {
            ArticulationDrive drive = robotJoints[i].xDrive;
            drive.target = joints.positions[i] * Mathf.Rad2Deg;
            robotJoints[i].xDrive = drive;
        }
    }

    void OnApplicationQuit()
    {
        if (receiveThread != null)
        {
            receiveThread.Abort();
        }
        if (udpClient != null)
        {
            udpClient.Close();
        }
    }
}
```

## 🎲 Part 3: Domain Randomization

### Why Domain Randomization?

Sim-to-real transfer often fails due to:
- Simplified physics in simulation
- Perfect sensors (no noise)
- Consistent lighting/textures
- Idealized object properties

**Solution:** Randomize simulation parameters during training to make models robust to real-world variations.

```mermaid
graph LR
    A[Simulation] --> B[Randomize<br/>Parameters]
    B --> C[Train Policy]
    C --> D{Test in<br/>Real World}
    D -->|Success| E[Deploy]
    D -->|Failure| F[Increase<br/>Randomization]
    F --> B

    style A fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style C fill:#6DDAF1,stroke:#0B202B,color:#0B202B
```

### Randomization Script (Unity)

```csharp
using UnityEngine;

public class DomainRandomizer : MonoBehaviour
{
    // Visual randomization
    public Material[] floorMaterials;
    public Light[] sceneLights;

    // Physics randomization
    public GameObject[] dynamicObjects;
    public float massVariation = 0.2f;  // ±20%
    public float frictionVariation = 0.3f;

    // Sensor randomization
    public Camera robotCamera;
    public float exposureRange = 2.0f;

    public void RandomizeEpisode()
    {
        RandomizeVisuals();
        RandomizePhysics();
        RandomizeSensors();
        RandomizeObjectPoses();
    }

    void RandomizeVisuals()
    {
        // Randomize floor material
        Renderer floorRenderer = GameObject.Find("Floor").GetComponent<Renderer>();
        floorRenderer.material = floorMaterials[Random.Range(0, floorMaterials.Length)];

        // Randomize lighting
        foreach (Light light in sceneLights)
        {
            light.intensity = Random.Range(0.5f, 2.0f);
            light.colorTemperature = Random.Range(3000f, 7000f);
        }

        // Randomize skybox
        RenderSettings.skybox.SetFloat("_Exposure", Random.Range(0.5f, 1.5f));
    }

    void RandomizePhysics()
    {
        foreach (GameObject obj in dynamicObjects)
        {
            Rigidbody rb = obj.GetComponent<Rigidbody>();
            if (rb != null)
            {
                // Randomize mass
                float baseMass = rb.mass;
                rb.mass = baseMass * Random.Range(1 - massVariation, 1 + massVariation);

                // Randomize friction
                Collider col = obj.GetComponent<Collider>();
                PhysicMaterial mat = new PhysicMaterial();
                mat.dynamicFriction = Random.Range(0.1f, 0.8f);
                mat.staticFriction = Random.Range(0.1f, 0.8f);
                col.material = mat;
            }
        }

        // Randomize gravity (small variations)
        Physics.gravity = new Vector3(0, Random.Range(-10f, -9.5f), 0);
    }

    void RandomizeSensors()
    {
        // Camera noise/distortion
        robotCamera.fieldOfView = Random.Range(55f, 65f);

        // Add post-processing noise
        // (Requires post-processing package)
    }

    void RandomizeObjectPoses()
    {
        foreach (GameObject obj in dynamicObjects)
        {
            // Randomize position (within bounds)
            Vector3 randomPos = new Vector3(
                Random.Range(-2f, 2f),
                obj.transform.position.y,
                Random.Range(-2f, 2f)
            );
            obj.transform.position = randomPos;

            // Randomize rotation
            obj.transform.rotation = Quaternion.Euler(
                0,
                Random.Range(0f, 360f),
                0
            );
        }
    }
}
```

**Call in ML-Agents:**

```csharp
public override void OnEpisodeBegin()
{
    GetComponent<DomainRandomizer>().RandomizeEpisode();
}
```

## 🔬 Part 4: Sim-to-Real Validation

### Metrics to Track

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

| Metric | Simulation | Real World | Acceptable Gap |
|--------|------------|------------|----------------|
| **Task Success Rate** | 95% | >80% | &lt;15% |
| **Execution Time** | 10s | 12s | &lt;20% |
| **Position Error** | 1cm | 3cm | &lt;3cm |
| **Grasp Success** | 90% | >70% | &lt;20% |
| **Energy Consumption** | 100J | 120J | &lt;25% |

</div>

### Validation Node

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from geometry_msgs.msg import PoseStamped
from std_msgs.msg import Bool
import numpy as np
import matplotlib.pyplot as plt


class SimToRealValidator(Node):
    """
    Compare simulation predictions vs real-world measurements.
    """

    def __init__(self):
        super().__init__('sim_to_real_validator')

        # Storage
        self.sim_trajectory = []
        self.real_trajectory = []

        # Subscribers
        self.sim_sub = self.create_subscription(
            PoseStamped,
            '/sim/robot/pose',
            self.sim_pose_callback,
            10
        )

        self.real_sub = self.create_subscription(
            PoseStamped,
            '/real/robot/pose',
            self.real_pose_callback,
            10
        )

        self.timer = self.create_timer(1.0, self.compute_metrics)

    def sim_pose_callback(self, msg):
        pose = [
            msg.pose.position.x,
            msg.pose.position.y,
            msg.pose.position.z
        ]
        self.sim_trajectory.append(pose)

    def real_pose_callback(self, msg):
        pose = [
            msg.pose.position.x,
            msg.pose.position.y,
            msg.pose.position.z
        ]
        self.real_trajectory.append(pose)

    def compute_metrics(self):
        if len(self.sim_trajectory) < 10 or len(self.real_trajectory) < 10:
            return

        # Align trajectories (simple approach: truncate to same length)
        min_len = min(len(self.sim_trajectory), len(self.real_trajectory))
        sim = np.array(self.sim_trajectory[:min_len])
        real = np.array(self.real_trajectory[:min_len])

        # Compute RMSE
        rmse = np.sqrt(np.mean((sim - real)**2))

        # Max deviation
        max_dev = np.max(np.linalg.norm(sim - real, axis=1))

        self.get_logger().info(
            f'Validation: RMSE={rmse:.4f}m, Max Deviation={max_dev:.4f}m'
        )

        # Save plot
        self.plot_trajectories(sim, real)

    def plot_trajectories(self, sim, real):
        """Plot sim vs real trajectories."""
        fig = plt.figure(figsize=(10, 5))

        # XY plot
        ax1 = fig.add_subplot(121)
        ax1.plot(sim[:, 0], sim[:, 1], 'b-', label='Simulation')
        ax1.plot(real[:, 0], real[:, 1], 'r--', label='Real')
        ax1.set_xlabel('X (m)')
        ax1.set_ylabel('Y (m)')
        ax1.legend()
        ax1.grid(True)
        ax1.set_title('XY Trajectory')

        # Error over time
        ax2 = fig.add_subplot(122)
        errors = np.linalg.norm(sim - real, axis=1)
        ax2.plot(errors, 'g-')
        ax2.set_xlabel('Time step')
        ax2.set_ylabel('Position Error (m)')
        ax2.grid(True)
        ax2.set_title('Tracking Error')

        plt.tight_layout()
        plt.savefig('/tmp/sim_to_real_validation.png')
        plt.close()


def main():
    rclpy.init()
    node = SimToRealValidator()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

## 📊 Part 5: Digital Twin Dashboard

### Foxglove Studio Setup

**Foxglove** is a modern robotics visualization tool.

```bash
# Install Foxglove
wget https://github.com/foxglove/studio/releases/download/v1.x.x/foxglove-studio-1.x.x-linux-amd64.deb
sudo dpkg -i foxglove-studio-*.deb

# Launch
foxglove-studio

# Connect to ROS 2: WebSocket Bridge
ros2 launch foxglove_bridge foxglove_bridge_launch.xml
```

**Dashboard Panels:**
- 3D robot visualization (sim + real overlaid)
- Joint angle plots (sim vs real)
- Battery/temperature gauges
- Camera feeds (side-by-side)
- Error metrics graph

## 🎯 Week 6 Capstone: Complete Digital Twin System

**Objective**: Build bidirectional digital twin with validation dashboard.

### Requirements

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

1. **Simulation (Gazebo or Unity):**
   - Mobile robot with sensors
   - Dynamic warehouse environment

2. **Synchronization:**
   - Real-time state sync (50 Hz minimum)
   - Bidirectional communication (sim ↔ ROS 2)

3. **Domain Randomization:**
   - Visual (lighting, textures)
   - Physics (mass, friction)
   - Sensor noise

4. **Validation:**
   - Trajectory comparison plots
   - Success rate metrics
   - Performance report

5. **Dashboard:**
   - Foxglove or custom web dashboard
   - Real-time visualization
   - Metrics display

6. **Deliverables:**
   - Sync node source code
   - Randomization configuration
   - Validation scripts
   - Demo video (3-5 min)
   - Technical report (2-3 pages)

</div>

### Grading Rubric

- State synchronization accuracy (25%)
- Domain randomization breadth (20%)
- Validation methodology (20%)
- Dashboard quality (15%)
- Documentation (10%)
- Innovation (10%)

## 📚 Additional Resources

- [Digital Twin Consortium](https://www.digitaltwinconsortium.org/)
- [Domain Randomization Paper](https://arxiv.org/abs/1703.06907)
- [Foxglove Studio Docs](https://foxglove.dev/docs)

## ✅ Week 6 Checklist

- [ ] Understand digital twin concepts
- [ ] Implemented state synchronization
- [ ] Applied domain randomization
- [ ] Created validation metrics
- [ ] Built dashboard visualization
- [ ] Completed digital twin capstone

## 🚦 Navigation

<div style={{display: 'flex', justifyContent: 'space-between', marginTop: '3rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

<div>
**Previous**: [Week 5: Unity for Robotics](./week5.md)
</div>

<div>
**Next**: [Module 3: NVIDIA Isaac →](../module3/overview.md)
</div>

</div>

---

<div style={{textAlign: 'center', marginTop: '2rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '1px solid #6DDAF1'}}>

**Module 2 Complete!**

You've mastered simulation environments. Next: GPU-accelerated robotics with NVIDIA Isaac.

</div>
