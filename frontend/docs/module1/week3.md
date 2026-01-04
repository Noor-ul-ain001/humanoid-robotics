---
sidebar_position: 4
title: Week 3 - Packages & Launch Files
description: Create professional ROS 2 packages with custom messages and orchestrate multi-node systems with launch files
---

# Week 3: Packages & Launch Files

<div style={{backgroundColor: '#0B202B', padding: '2rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

## This Week's Mission

Level up from single-node scripts to professional package development. You'll create custom message types, organize code into reusable packages, and use launch files to start complex multi-node systems with a single command.

</div>

## 📋 Weekly Overview

```mermaid
gantt
    title Week 3 Learning Path
    dateFormat  HH:mm
    axisFormat %H:%M

    section Day 1-2
    Workspace & Package Creation    :active, 00:00, 3h
    Custom Messages & Services      :active, 03:00, 4h

    section Day 3-4
    Launch Files in Python/XML      :active, 07:00, 4h
    TF2 Coordinate Frames          :active, 11:00, 3h

    section Day 5-7
    Integration Testing            :active, 14:00, 3h
    Robot Bringup System          :active, 17:00, 7h
```

## 📦 Part 1: ROS 2 Package Architecture

### Understanding Workspaces

```
ros2_workspace/
├── src/                           # Source space (your code)
│   ├── my_robot_bringup/          # Launch files package
│   ├── my_robot_description/      # URDF models
│   ├── my_robot_interfaces/       # Custom msgs/srvs/actions
│   ├── my_robot_control/          # Control nodes
│   └── my_robot_perception/       # Sensor processing
├── build/                         # Build artifacts (auto-generated)
├── install/                       # Installed packages (auto-generated)
└── log/                           # Build logs (auto-generated)
```

### Creating a Python Package

```bash
cd ~/ros2_ws/src

# Create package with dependencies
ros2 pkg create my_robot_control \
  --build-type ament_python \
  --dependencies rclpy std_msgs geometry_msgs sensor_msgs \
  --node-name controller_node

# Package structure created:
# my_robot_control/
# ├── my_robot_control/
# │   ├── __init__.py
# │   └── controller_node.py
# ├── package.xml         # Package metadata
# ├── setup.py           # Python build config
# ├── setup.cfg
# ├── resource/
# └── test/
```

### Creating a C++ Package

```bash
ros2 pkg create my_robot_drivers \
  --build-type ament_cmake \
  --dependencies rclcpp std_msgs sensor_msgs \
  --node-name motor_driver

# Package structure:
# my_robot_drivers/
# ├── CMakeLists.txt      # Build configuration
# ├── package.xml
# ├── include/my_robot_drivers/
# ├── src/
# │   └── motor_driver.cpp
# └── launch/
```

### Package Metadata (package.xml)

```xml
<?xml version="1.0"?>
<package format="3">
  <name>my_robot_control</name>
  <version>1.0.0</version>
  <description>Robot control nodes for autonomous navigation</description>
  <maintainer email="you@example.com">Your Name</maintainer>
  <license>Apache-2.0</license>

  <!-- Build dependencies -->
  <buildtool_depend>ament_python</buildtool_depend>

  <!-- Runtime dependencies -->
  <depend>rclpy</depend>
  <depend>std_msgs</depend>
  <depend>geometry_msgs</depend>
  <depend>sensor_msgs</depend>
  <depend>my_robot_interfaces</depend>

  <!-- Test dependencies -->
  <test_depend>ament_copyright</test_depend>
  <test_depend>ament_flake8</test_depend>
  <test_depend>ament_pep257</test_depend>
  <test_depend>python3-pytest</test_depend>

  <export>
    <build_type>ament_python</build_type>
  </export>
</package>
```

## 🔧 Part 2: Custom Messages and Interfaces

### Creating an Interfaces Package

```bash
ros2 pkg create my_robot_interfaces \
  --build-type ament_cmake \
  --dependencies rosidl_default_generators

cd my_robot_interfaces
mkdir msg srv action
```

### Custom Message Definition

Create `msg/BatteryStatus.msg`:

```
# Battery telemetry message

std_msgs/Header header

float32 voltage          # Volts
float32 current          # Amperes
float32 percentage       # 0-100%
float32 temperature      # Celsius
bool is_charging
string health_status     # "good", "degraded", "critical"
```

Create `msg/ObstacleArray.msg`:

```
# Array of detected obstacles

std_msgs/Header header

Obstacle[] obstacles

# Individual obstacle
MSG: Obstacle
geometry_msgs/Point position
float32 radius
string type  # "static", "dynamic", "unknown"
```

### Custom Service Definition

Create `srv/SetRobotMode.srv`:

```
# Request
string mode  # "autonomous", "manual", "idle"
---
# Response
bool success
string message
string current_mode
```

### Custom Action Definition

Create `action/FollowPath.action`:

```
# Goal: List of waypoints to follow
geometry_msgs/PoseStamped[] waypoints
---
# Result: Final outcome
bool success
int32 waypoints_reached
float32 total_distance
---
# Feedback: Current progress
int32 current_waypoint_index
geometry_msgs/PoseStamped current_pose
float32 distance_to_next_waypoint
float32 percent_complete
```

### Building Custom Interfaces

Edit `CMakeLists.txt`:

```cmake
cmake_minimum_required(VERSION 3.8)
project(my_robot_interfaces)

if(CMAKE_COMPILER_IS_GNUCXX OR CMAKE_CXX_COMPILER_ID MATCHES "Clang")
  add_compile_options(-Wall -Wextra -Wpedantic)
endif()

# Find dependencies
find_package(ament_cmake REQUIRED)
find_package(rosidl_default_generators REQUIRED)
find_package(std_msgs REQUIRED)
find_package(geometry_msgs REQUIRED)

# Generate interfaces
rosidl_generate_interfaces(${PROJECT_NAME}
  "msg/BatteryStatus.msg"
  "msg/ObstacleArray.msg"
  "srv/SetRobotMode.srv"
  "action/FollowPath.action"
  DEPENDENCIES std_msgs geometry_msgs
)

ament_package()
```

Build and verify:

```bash
cd ~/ros2_ws
colcon build --packages-select my_robot_interfaces
source install/setup.bash

# Verify messages
ros2 interface show my_robot_interfaces/msg/BatteryStatus

# Verify services
ros2 interface show my_robot_interfaces/srv/SetRobotMode

# Verify actions
ros2 interface show my_robot_interfaces/action/FollowPath
```

### Using Custom Messages

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from my_robot_interfaces.msg import BatteryStatus
from std_msgs.msg import Header

class BatteryMonitor(Node):
    def __init__(self):
        super().__init__('battery_monitor')

        self.publisher = self.create_publisher(
            BatteryStatus,
            'battery/status',
            10
        )

        self.timer = self.create_timer(1.0, self.publish_status)
        self.voltage = 12.6

    def publish_status(self):
        msg = BatteryStatus()

        # Fill header
        msg.header = Header()
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.header.frame_id = 'base_link'

        # Fill battery data
        msg.voltage = self.voltage
        msg.current = 2.5
        msg.percentage = ((self.voltage - 10.0) / 2.6) * 100
        msg.temperature = 25.0
        msg.is_charging = False

        if msg.percentage > 50:
            msg.health_status = 'good'
        elif msg.percentage > 20:
            msg.health_status = 'degraded'
        else:
            msg.health_status = 'critical'

        self.publisher.publish(msg)
        self.voltage -= 0.01  # Simulate drain


def main():
    rclpy.init()
    node = BatteryMonitor()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

## 🚀 Part 3: Launch Files

### Why Launch Files?

```mermaid
graph LR
    A[Without Launch Files] --> B[Terminal 1: roscore]
    A --> C[Terminal 2: camera_node]
    A --> D[Terminal 3: lidar_node]
    A --> E[Terminal 4: control_node]
    A --> F[Terminal 5: rviz2]

    G[With Launch File] --> H[One Command:<br/>ros2 launch robot.launch.py]

    style G fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style H fill:#6DDAF1,stroke:#0B202B,color:#0B202B
```

### Python Launch File

Create `launch/robot_bringup.launch.py`:

```python
from launch import LaunchDescription
from launch_ros.actions import Node
from launch.actions import DeclareLaunchArgument, ExecuteProcess
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution
from launch_ros.substitutions import FindPackageShare


def generate_launch_description():
    """
    Launch entire robot system with one command.
    """

    # Declare launch arguments
    use_sim_time = LaunchConfiguration('use_sim_time', default='false')
    log_level = LaunchConfiguration('log_level', default='info')

    # Camera node
    camera_node = Node(
        package='my_robot_perception',
        executable='camera_publisher',
        name='camera',
        parameters=[{
            'use_sim_time': use_sim_time,
            'frame_rate': 30.0,
            'resolution': [640, 480]
        }],
        output='screen',
        arguments=['--ros-args', '--log-level', log_level]
    )

    # LiDAR node
    lidar_node = Node(
        package='my_robot_drivers',
        executable='lidar_driver',
        name='lidar',
        parameters=[{
            'use_sim_time': use_sim_time,
            'scan_rate': 10.0
        }],
        output='screen'
    )

    # Control node
    control_node = Node(
        package='my_robot_control',
        executable='controller',
        name='controller',
        parameters=[{
            'use_sim_time': use_sim_time,
            'max_velocity': 1.0,
            'max_angular_velocity': 2.0
        }],
        remappings=[
            ('/cmd_vel', '/robot/cmd_vel'),
            ('/odom', '/robot/odom')
        ],
        output='screen'
    )

    # RViz visualization
    rviz_config = PathJoinSubstitution([
        FindPackageShare('my_robot_bringup'),
        'config',
        'robot_view.rviz'
    ])

    rviz_node = Node(
        package='rviz2',
        executable='rviz2',
        name='rviz2',
        arguments=['-d', rviz_config],
        output='screen'
    )

    return LaunchDescription([
        # Arguments
        DeclareLaunchArgument(
            'use_sim_time',
            default_value='false',
            description='Use simulation time'
        ),
        DeclareLaunchArgument(
            'log_level',
            default_value='info',
            choices=['debug', 'info', 'warn', 'error'],
            description='Logging severity'
        ),

        # Nodes
        camera_node,
        lidar_node,
        control_node,
        rviz_node
    ])
```

### XML Launch File

Create `launch/sensors.launch.xml`:

```xml
<launch>
  <!-- Arguments -->
  <arg name="use_sim_time" default="false" />
  <arg name="namespace" default="robot" />

  <!-- Camera node -->
  <node pkg="my_robot_perception" exec="camera_publisher" name="camera">
    <param name="use_sim_time" value="$(var use_sim_time)" />
    <param name="frame_rate" value="30.0" />
    <remap from="/camera/image_raw" to="/$(var namespace)/camera/image_raw" />
  </node>

  <!-- LiDAR node -->
  <node pkg="my_robot_drivers" exec="lidar_driver" name="lidar">
    <param name="use_sim_time" value="$(var use_sim_time)" />
    <param name="scan_rate" value="10.0" />
    <remap from="/scan" to="/$(var namespace)/scan" />
  </node>

  <!-- IMU node -->
  <node pkg="my_robot_drivers" exec="imu_driver" name="imu">
    <param name="use_sim_time" value="$(var use_sim_time)" />
    <param name="publish_rate" value="100.0" />
  </node>
</launch>
```

### Launching Systems

```bash
# Launch with default parameters
ros2 launch my_robot_bringup robot_bringup.launch.py

# Override parameters
ros2 launch my_robot_bringup robot_bringup.launch.py \
  use_sim_time:=true \
  log_level:=debug

# Launch XML file
ros2 launch my_robot_bringup sensors.launch.xml namespace:=robot1
```

### Composable Nodes (Advanced)

```python
from launch import LaunchDescription
from launch_ros.actions import ComposableNodeContainer
from launch_ros.descriptions import ComposableNode


def generate_launch_description():
    """
    Launch nodes in a single process for efficiency.
    """

    container = ComposableNodeContainer(
        name='robot_container',
        namespace='',
        package='rclcpp_components',
        executable='component_container',
        composable_node_descriptions=[
            ComposableNode(
                package='my_robot_perception',
                plugin='perception::CameraNode',
                name='camera',
                parameters=[{'frame_rate': 30.0}]
            ),
            ComposableNode(
                package='my_robot_perception',
                plugin='perception::ImageProcessor',
                name='processor',
                parameters=[{'algorithm': 'edge_detection'}]
            ),
        ],
        output='screen',
    )

    return LaunchDescription([container])
```

## 🗺️ Part 4: TF2 Coordinate Transformations

### Understanding TF2

```mermaid
graph TB
    A[base_link] --> B[camera_link]
    A --> C[lidar_link]
    A --> D[imu_link]

    E[map] --> F[odom]
    F --> A

    style A fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style E fill:#6DDAF1,stroke:#0B202B,color:#0B202B
```

### Broadcasting Static Transforms

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from tf2_ros import StaticTransformBroadcaster
from geometry_msgs.msg import TransformStamped
import math


class StaticFramePublisher(Node):
    """
    Publish static transforms between robot components.
    """

    def __init__(self):
        super().__init__('static_frame_publisher')

        self.tf_broadcaster = StaticTransformBroadcaster(self)

        # Camera mounted 10cm forward, 5cm up from base
        self.broadcast_transform(
            'base_link', 'camera_link',
            0.1, 0.0, 0.05,  # x, y, z
            0.0, 0.0, 0.0    # roll, pitch, yaw
        )

        # LiDAR mounted 15cm forward
        self.broadcast_transform(
            'base_link', 'lidar_link',
            0.15, 0.0, 0.02,
            0.0, 0.0, 0.0
        )

    def broadcast_transform(self, parent, child, x, y, z, roll, pitch, yaw):
        """
        Publish static transform between two frames.
        """
        t = TransformStamped()

        t.header.stamp = self.get_clock().now().to_msg()
        t.header.frame_id = parent
        t.child_frame_id = child

        t.transform.translation.x = x
        t.transform.translation.y = y
        t.transform.translation.z = z

        # Convert RPY to quaternion (simplified)
        cy = math.cos(yaw * 0.5)
        sy = math.sin(yaw * 0.5)
        cp = math.cos(pitch * 0.5)
        sp = math.sin(pitch * 0.5)
        cr = math.cos(roll * 0.5)
        sr = math.sin(roll * 0.5)

        t.transform.rotation.w = cr * cp * cy + sr * sp * sy
        t.transform.rotation.x = sr * cp * cy - cr * sp * sy
        t.transform.rotation.y = cr * sp * cy + sr * cp * sy
        t.transform.rotation.z = cr * cp * sy - sr * sp * cy

        self.tf_broadcaster.sendTransform(t)


def main():
    rclpy.init()
    node = StaticFramePublisher()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

### Using TF2 in Launch Files

```python
from launch_ros.actions import Node

# Static transform publisher (built-in)
static_tf = Node(
    package='tf2_ros',
    executable='static_transform_publisher',
    name='static_tf_camera',
    arguments=['0.1', '0', '0.05', '0', '0', '0', 'base_link', 'camera_link']
)
```

## 🧪 Part 5: Testing and Validation

### Integration Test with Launch Testing

Create `test/test_robot_bringup.py`:

```python
import unittest
import pytest
import rclpy
from launch import LaunchDescription
from launch_ros.actions import Node
from launch_testing.actions import ReadyToTest


@pytest.mark.launch_test
def generate_test_description():
    """
    Launch nodes for integration testing.
    """
    camera_node = Node(
        package='my_robot_perception',
        executable='camera_publisher',
        name='camera'
    )

    return LaunchDescription([
        camera_node,
        ReadyToTest()
    ])


class TestRobotBringup(unittest.TestCase):
    """
    Integration tests for robot system.
    """

    @classmethod
    def setUpClass(cls):
        rclpy.init()

    @classmethod
    def tearDownClass(cls):
        rclpy.shutdown()

    def test_camera_publishes(self):
        """
        Verify camera node publishes images.
        """
        node = rclpy.create_node('test_node')

        # Subscribe to camera topic
        messages = []

        def callback(msg):
            messages.append(msg)

        from sensor_msgs.msg import Image
        subscription = node.create_subscription(
            Image,
            '/camera/image_raw',
            callback,
            10
        )

        # Wait for messages
        timeout = 5.0
        start_time = node.get_clock().now()

        while len(messages) == 0:
            rclpy.spin_once(node, timeout_sec=0.1)
            if (node.get_clock().now() - start_time).nanoseconds / 1e9 > timeout:
                break

        node.destroy_subscription(subscription)
        node.destroy_node()

        self.assertGreater(len(messages), 0, 'Camera did not publish images')
```

Run tests:

```bash
colcon test --packages-select my_robot_bringup
colcon test-result --verbose
```

## 🎯 Week 3 Capstone: Complete Robot Bringup System

**Objective**: Create a professional package structure for a mobile robot with sensors.

### Requirements

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

**Packages to Create:**

1. **my_robot_interfaces** (custom messages/services/actions)
   - BatteryStatus message
   - SetRobotMode service
   - NavigateToGoal action

2. **my_robot_description** (URDF models - simplified)
   - Robot visual model (optional for this week)

3. **my_robot_bringup** (launch files)
   - `sensors.launch.py` - Camera, LiDAR, IMU
   - `robot.launch.py` - Full system with control
   - `static_transforms.launch.py` - TF tree

4. **my_robot_control** (control nodes)
   - Controller node subscribing to sensors
   - Battery monitor
   - Mode switcher service

</div>

### Launch File Architecture

```python
# master.launch.py

from launch import LaunchDescription
from launch.actions import IncludeLaunchDescription
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch_ros.substitutions import FindPackageShare
from launch.substitutions import PathJoinSubstitution


def generate_launch_description():
    """
    Master launch file that includes all subsystems.
    """

    sensors_launch = IncludeLaunchDescription(
        PythonLaunchDescriptionSource([
            PathJoinSubstitution([
                FindPackageShare('my_robot_bringup'),
                'launch',
                'sensors.launch.py'
            ])
        ])
    )

    static_tf_launch = IncludeLaunchDescription(
        PythonLaunchDescriptionSource([
            PathJoinSubstitution([
                FindPackageShare('my_robot_bringup'),
                'launch',
                'static_transforms.launch.py'
            ])
        ])
    )

    control_launch = IncludeLaunchDescription(
        PythonLaunchDescriptionSource([
            PathJoinSubstitution([
                FindPackageShare('my_robot_bringup'),
                'launch',
                'control.launch.py'
            ])
        ])
    )

    return LaunchDescription([
        static_tf_launch,
        sensors_launch,
        control_launch
    ])
```

### Grading Rubric

- Custom interfaces compile and install (20%)
- All nodes launch without errors (20%)
- TF tree is complete (base_link → sensors) (15%)
- Parameters work correctly (15%)
- Launch file organization follows best practices (15%)
- Code quality and documentation (15%)

### Submission

```bash
# Build everything
cd ~/ros2_ws
colcon build

# Test launch
ros2 launch my_robot_bringup master.launch.py

# Verify TF tree
ros2 run tf2_tools view_frames

# Export package list
ros2 pkg list | grep my_robot > submission.txt
```

## 📚 Additional Resources

- [Creating a Package](https://docs.ros.org/en/humble/Tutorials/Beginner-Client-Libraries/Creating-Your-First-ROS2-Package.html)
- [Custom Interfaces](https://docs.ros.org/en/humble/Tutorials/Beginner-Client-Libraries/Custom-ROS2-Interfaces.html)
- [Launch Files](https://docs.ros.org/en/humble/Tutorials/Intermediate/Launch/Launch-Main.html)
- [TF2 Tutorials](https://docs.ros.org/en/humble/Tutorials/Intermediate/Tf2/Tf2-Main.html)

## ✅ Week 3 Checklist

- [ ] Create Python and C++ packages
- [ ] Define custom messages, services, actions
- [ ] Write launch files in Python and XML
- [ ] Set up static TF transforms
- [ ] Use parameters in launch files
- [ ] Write integration tests
- [ ] Complete robot bringup capstone

## 🚦 Navigation

<div style={{display: 'flex', justifyContent: 'space-between', marginTop: '3rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

<div>
**Previous**: [Week 2: Communication Patterns](./week2.md)
</div>

<div>
**Next**: [Module 2: Simulation Environments →](../module2/overview.md)
</div>

</div>

---

<div style={{textAlign: 'center', marginTop: '2rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '1px solid #6DDAF1'}}>

**Module 1 Complete!**

You've mastered ROS 2 fundamentals. Next: simulate robots in Gazebo and Unity.

</div>
