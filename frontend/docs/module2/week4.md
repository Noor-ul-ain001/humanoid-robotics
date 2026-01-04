---
sidebar_position: 2
title: Week 4 - Gazebo Fortress Fundamentals
description: Master Gazebo simulation for robotics with world building, URDF modeling, and sensor simulation
---

# Week 4: Gazebo Fortress Fundamentals

<div style={{backgroundColor: '#0B202B', padding: '2rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

## This Week's Mission

Build your first virtual robot world in Gazebo Fortress. By the end of this week, you'll simulate a mobile robot with realistic sensors navigating through custom environments - all without touching physical hardware.

</div>

## 📋 Weekly Overview

```mermaid
gantt
    title Week 4 Learning Path
    dateFormat  HH:mm
    axisFormat %H:%M

    section Day 1-2
    Install Gazebo Fortress      :active, 00:00, 3h
    World Building Basics        :active, 03:00, 4h

    section Day 3-4
    URDF Robot Modeling         :active, 07:00, 5h
    Sensor Plugins             :active, 12:00, 3h

    section Day 5-7
    ROS 2 Gazebo Bridge        :active, 15:00, 4h
    Warehouse Navigation       :active, 19:00, 6h
```

## 🔧 Part 1: Installing Gazebo Fortress

### Why Gazebo Fortress?

```mermaid
graph TB
    A[Gazebo Fortress] --> B[Native ROS 2 Support]
    A --> C[Modern Physics<br/>Bullet, DART, ODE]
    A --> D[GPU Ray Sensors]
    A --> E[Distributed Simulation]

    style A fill:#6DDAF1,stroke:#0B202B,color:#0B202B
```

### Installation on Ubuntu 22.04

```bash
# Add Gazebo repository
sudo apt-get update
sudo apt-get install wget
sudo sh -c 'echo "deb http://packages.osrfoundation.org/gazebo/ubuntu-stable `lsb_release -cs` main" > /etc/apt/sources.list.d/gazebo-stable.list'
wget https://packages.osrfoundation.org/gazebo.key -O - | sudo apt-key add -

# Install Gazebo Fortress
sudo apt-get update
sudo apt-get install gz-fortress

# Install ROS 2 Gazebo packages
sudo apt install ros-humble-ros-gz

# Verify installation
gz sim --version
```

**Expected Output:**
```
Gazebo Sim, version 7.x.x
Copyright (C) 2018 Open Source Robotics Foundation
```

### First Launch

```bash
# Launch empty world
gz sim empty.sdf

# Launch with shapes (test rendering)
gz sim shapes.sdf
```

:::tip Troubleshooting Graphics
If you see black screen or errors:
```bash
# Check OpenGL version (need 3.3+)
glxinfo | grep "OpenGL version"

# For VirtualBox/VMware users
export LIBGL_ALWAYS_SOFTWARE=1
gz sim empty.sdf
```
:::

## 🌍 Part 2: World Building with SDF

### Understanding SDF Format

SDF (Simulation Description Format) defines worlds, models, and physics.

**Basic World Structure:**

```xml
<?xml version="1.0" ?>
<sdf version="1.8">
  <world name="my_warehouse">

    <!-- Physics engine configuration -->
    <physics name="1ms" type="ignored">
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1.0</real_time_factor>
    </physics>

    <!-- Lighting -->
    <light type="directional" name="sun">
      <cast_shadows>true</cast_shadows>
      <pose>0 0 10 0 0 0</pose>
      <diffuse>0.8 0.8 0.8 1</diffuse>
      <specular>0.2 0.2 0.2 1</specular>
      <direction>-0.5 0.1 -0.9</direction>
    </light>

    <!-- Ground plane -->
    <model name="ground_plane">
      <static>true</static>
      <link name="link">
        <collision name="collision">
          <geometry>
            <plane>
              <normal>0 0 1</normal>
            </plane>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <plane>
              <normal>0 0 1</normal>
              <size>100 100</size>
            </plane>
          </geometry>
          <material>
            <ambient>0.8 0.8 0.8 1</ambient>
            <diffuse>0.8 0.8 0.8 1</diffuse>
          </material>
        </visual>
      </link>
    </model>

    <!-- Add warehouse obstacles -->
    <include>
      <uri>https://fuel.gazebosim.org/1.0/OpenRobotics/models/Warehouse</uri>
      <pose>0 0 0 0 0 0</pose>
    </include>

  </world>
</sdf>
```

### Creating Custom Models

**Box Obstacle:**

```xml
<!-- models/box_obstacle/model.sdf -->
<?xml version="1.0" ?>
<sdf version="1.8">
  <model name="box_obstacle">
    <static>true</static>
    <link name="link">
      <pose>0 0 0.5 0 0 0</pose>

      <collision name="collision">
        <geometry>
          <box>
            <size>1 1 1</size>
          </box>
        </geometry>
      </collision>

      <visual name="visual">
        <geometry>
          <box>
            <size>1 1 1</size>
          </box>
        </geometry>
        <material>
          <ambient>0.3 0.3 0.8 1</ambient>
          <diffuse>0.3 0.3 0.8 1</diffuse>
        </material>
      </visual>
    </link>
  </model>
</sdf>
```

### Model Library Management

```bash
# Set Gazebo model path
export GZ_SIM_RESOURCE_PATH=$HOME/gazebo_models:$GZ_SIM_RESOURCE_PATH

# Download models from Fuel
gz fuel download -u https://fuel.gazebosim.org/1.0/OpenRobotics/models/Construction Cone

# List available models
gz model --list
```

## 🤖 Part 3: URDF Robot Modeling

### Converting URDF to SDF

ROS 2 uses URDF, Gazebo uses SDF. We'll bridge them:

**Simple Mobile Robot (URDF):**

Create `models/my_robot/robot.urdf.xacro`:

```xml
<?xml version="1.0"?>
<robot xmlns:xacro="http://www.ros.org/wiki/xacro" name="mobile_robot">

  <!-- Constants -->
  <xacro:property name="wheel_radius" value="0.1"/>
  <xacro:property name="wheel_width" value="0.05"/>
  <xacro:property name="base_length" value="0.6"/>
  <xacro:property name="base_width" value="0.4"/>
  <xacro:property name="base_height" value="0.2"/>

  <!-- Base Link -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="${base_length} ${base_width} ${base_height}"/>
      </geometry>
      <material name="blue">
        <color rgba="0.2 0.2 0.8 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="${base_length} ${base_width} ${base_height}"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="10"/>
      <inertia ixx="0.133" ixy="0.0" ixz="0.0" iyy="0.233" iyz="0.0" izz="0.333"/>
    </inertial>
  </link>

  <!-- Wheel Macro -->
  <xacro:macro name="wheel" params="prefix reflect">
    <link name="${prefix}_wheel">
      <visual>
        <geometry>
          <cylinder radius="${wheel_radius}" length="${wheel_width}"/>
        </geometry>
        <material name="black">
          <color rgba="0.1 0.1 0.1 1"/>
        </material>
      </visual>
      <collision>
        <geometry>
          <cylinder radius="${wheel_radius}" length="${wheel_width}"/>
        </geometry>
      </collision>
      <inertial>
        <mass value="1"/>
        <inertia ixx="0.001" ixy="0.0" ixz="0.0" iyy="0.001" iyz="0.0" izz="0.001"/>
      </inertial>
    </link>

    <joint name="${prefix}_wheel_joint" type="continuous">
      <parent link="base_link"/>
      <child link="${prefix}_wheel"/>
      <origin xyz="${base_length/4} ${reflect*(base_width/2 + wheel_width/2)} 0" rpy="-1.5708 0 0"/>
      <axis xyz="0 0 1"/>
    </joint>

    <!-- Gazebo wheel plugin -->
    <gazebo reference="${prefix}_wheel">
      <material>Gazebo/Black</material>
    </gazebo>
  </xacro:macro>

  <!-- Instantiate wheels -->
  <xacro:wheel prefix="left_front" reflect="1"/>
  <xacro:wheel prefix="right_front" reflect="-1"/>
  <xacro:wheel prefix="left_rear" reflect="1"/>
  <xacro:wheel prefix="right_rear" reflect="-1"/>

  <!-- Caster wheel (passive) -->
  <link name="caster">
    <visual>
      <geometry>
        <sphere radius="0.05"/>
      </geometry>
    </visual>
    <collision>
      <geometry>
        <sphere radius="0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.5"/>
      <inertia ixx="0.001" ixy="0.0" ixz="0.0" iyy="0.001" iyz="0.0" izz="0.001"/>
    </inertial>
  </link>

  <joint name="caster_joint" type="fixed">
    <parent link="base_link"/>
    <child link="caster"/>
    <origin xyz="-${base_length/3} 0 -${base_height/2 - 0.05}"/>
  </joint>

</robot>
```

### Adding Gazebo Plugins

**Differential Drive Controller:**

```xml
<!-- Add to robot.urdf.xacro -->
<gazebo>
  <plugin filename="gz-sim-diff-drive-system" name="gz::sim::systems::DiffDrive">
    <left_joint>left_front_wheel_joint</left_joint>
    <left_joint>left_rear_wheel_joint</left_joint>
    <right_joint>right_front_wheel_joint</right_joint>
    <right_joint>right_rear_wheel_joint</right_joint>
    <wheel_separation>${base_width + wheel_width}</wheel_separation>
    <wheel_radius>${wheel_radius}</wheel_radius>
    <odom_publish_frequency>50</odom_publish_frequency>
    <topic>/cmd_vel</topic>
    <odom_topic>/odom</odom_topic>
    <tf_topic>/tf</tf_topic>
  </plugin>
</gazebo>
```

## 📡 Part 4: Sensor Simulation

### LiDAR Sensor

```xml
<!-- Add to robot URDF -->
<link name="lidar_link">
  <visual>
    <geometry>
      <cylinder radius="0.05" length="0.07"/>
    </geometry>
    <material name="red">
      <color rgba="0.8 0.2 0.2 1"/>
    </material>
  </visual>
  <collision>
    <geometry>
      <cylinder radius="0.05" length="0.07"/>
    </geometry>
  </collision>
  <inertial>
    <mass value="0.2"/>
    <inertia ixx="0.0001" ixy="0" ixz="0" iyy="0.0001" iyz="0" izz="0.0001"/>
  </inertial>
</link>

<joint name="lidar_joint" type="fixed">
  <parent link="base_link"/>
  <child link="lidar_link"/>
  <origin xyz="${base_length/3} 0 ${base_height/2 + 0.07}" rpy="0 0 0"/>
</joint>

<gazebo reference="lidar_link">
  <sensor name="gpu_lidar" type="gpu_lidar">
    <topic>/scan</topic>
    <update_rate>10</update_rate>
    <lidar>
      <scan>
        <horizontal>
          <samples>360</samples>
          <resolution>1.0</resolution>
          <min_angle>-3.14159</min_angle>
          <max_angle>3.14159</max_angle>
        </horizontal>
      </scan>
      <range>
        <min>0.1</min>
        <max>10.0</max>
        <resolution>0.01</resolution>
      </range>
      <noise>
        <type>gaussian</type>
        <mean>0.0</mean>
        <stddev>0.01</stddev>
      </noise>
    </lidar>
    <always_on>1</always_on>
    <visualize>true</visualize>
  </sensor>
</gazebo>
```

### RGB-D Camera

```xml
<link name="camera_link">
  <visual>
    <geometry>
      <box size="0.05 0.1 0.05"/>
    </geometry>
  </visual>
  <collision>
    <geometry>
      <box size="0.05 0.1 0.05"/>
    </geometry>
  </collision>
  <inertial>
    <mass value="0.1"/>
    <inertia ixx="0.0001" ixy="0" ixz="0" iyy="0.0001" iyz="0" izz="0.0001"/>
  </inertial>
</link>

<joint name="camera_joint" type="fixed">
  <parent link="base_link"/>
  <child link="camera_link"/>
  <origin xyz="${base_length/2} 0 ${base_height/2}" rpy="0 0 0"/>
</joint>

<gazebo reference="camera_link">
  <sensor name="rgbd_camera" type="rgbd_camera">
    <camera>
      <horizontal_fov>1.047</horizontal_fov>
      <image>
        <width>640</width>
        <height>480</height>
        <format>R8G8B8</format>
      </image>
      <clip>
        <near>0.1</near>
        <far>10.0</far>
      </clip>
    </camera>
    <always_on>1</always_on>
    <update_rate>30</update_rate>
    <visualize>true</visualize>
    <topic>/camera/image_raw</topic>
  </sensor>
</gazebo>
```

### IMU Sensor

```xml
<link name="imu_link">
  <inertial>
    <mass value="0.01"/>
    <inertia ixx="0.00001" ixy="0" ixz="0" iyy="0.00001" iyz="0" izz="0.00001"/>
  </inertial>
</link>

<joint name="imu_joint" type="fixed">
  <parent link="base_link"/>
  <child link="imu_link"/>
  <origin xyz="0 0 0"/>
</joint>

<gazebo reference="imu_link">
  <sensor name="imu_sensor" type="imu">
    <always_on>1</always_on>
    <update_rate>100</update_rate>
    <topic>/imu</topic>
    <imu>
      <angular_velocity>
        <x>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>2e-4</stddev>
          </noise>
        </x>
        <y>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>2e-4</stddev>
          </noise>
        </y>
        <z>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>2e-4</stddev>
          </noise>
        </z>
      </angular_velocity>
      <linear_acceleration>
        <x>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>1.7e-2</stddev>
          </noise>
        </x>
        <y>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>1.7e-2</stddev>
          </noise>
        </y>
        <z>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>1.7e-2</stddev>
          </noise>
        </z>
      </linear_acceleration>
    </imu>
  </sensor>
</gazebo>
```

## 🔌 Part 5: ROS 2 Gazebo Bridge

### Launch File Integration

Create `launch/gazebo_sim.launch.py`:

```python
from launch import LaunchDescription
from launch.actions import IncludeLaunchDescription, DeclareLaunchArgument
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare
import os
from ament_index_python.packages import get_package_share_directory


def generate_launch_description():

    # Paths
    pkg_ros_gz_sim = get_package_share_directory('ros_gz_sim')
    pkg_robot_description = get_package_share_directory('my_robot_description')

    world_file = PathJoinSubstitution([
        pkg_robot_description,
        'worlds',
        'warehouse.sdf'
    ])

    urdf_file = PathJoinSubstitution([
        pkg_robot_description,
        'urdf',
        'robot.urdf.xacro'
    ])

    # Gazebo launch
    gazebo = IncludeLaunchDescription(
        PythonLaunchDescriptionSource([
            PathJoinSubstitution([
                pkg_ros_gz_sim,
                'launch',
                'gz_sim.launch.py'
            ])
        ]),
        launch_arguments={'gz_args': ['-r -v4 ', world_file]}.items()
    )

    # Spawn robot
    spawn_robot = Node(
        package='ros_gz_sim',
        executable='create',
        arguments=[
            '-topic', '/robot_description',
            '-name', 'mobile_robot',
            '-x', '0.0',
            '-y', '0.0',
            '-z', '0.1'
        ],
        output='screen'
    )

    # Robot state publisher
    robot_state_publisher = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        parameters=[{'robot_description': open(urdf_file).read()}],
        output='screen'
    )

    # ROS-Gazebo bridge for topics
    bridge = Node(
        package='ros_gz_bridge',
        executable='parameter_bridge',
        arguments=[
            '/scan@sensor_msgs/msg/LaserScan@gz.msgs.LaserScan',
            '/camera/image_raw@sensor_msgs/msg/Image@gz.msgs.Image',
            '/cmd_vel@geometry_msgs/msg/Twist@gz.msgs.Twist',
            '/odom@nav_msgs/msg/Odometry@gz.msgs.Odometry',
            '/imu@sensor_msgs/msg/Imu@gz.msgs.IMU'
        ],
        output='screen'
    )

    # RViz for visualization
    rviz_config = PathJoinSubstitution([
        pkg_robot_description,
        'config',
        'robot_view.rviz'
    ])

    rviz = Node(
        package='rviz2',
        executable='rviz2',
        arguments=['-d', rviz_config],
        output='screen'
    )

    return LaunchDescription([
        gazebo,
        robot_state_publisher,
        spawn_robot,
        bridge,
        rviz
    ])
```

### Running the Simulation

```bash
# Build workspace
cd ~/ros2_ws
colcon build --packages-select my_robot_description

# Source and launch
source install/setup.bash
ros2 launch my_robot_description gazebo_sim.launch.py

# Control robot (new terminal)
ros2 run teleop_twist_keyboard teleop_twist_keyboard --ros-args -r /cmd_vel:=/cmd_vel

# View sensor data
ros2 topic echo /scan
ros2 topic hz /camera/image_raw
```

## 🧪 Part 6: Physics Engine Tuning

### Choosing Physics Engine

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

| Engine | Pros | Cons | Use Case |
|--------|------|------|----------|
| **ODE** | Fast, stable | Less accurate | Mobile robots, prototyping |
| **Bullet** | Accurate collisions | Slower | Manipulation, complex contacts |
| **DART** | Precise dynamics | Slowest | Research, validation |

</div>

### Physics Configuration

```xml
<!-- In world SDF -->
<physics name="fast_physics" type="ode">
  <max_step_size>0.001</max_step_size>
  <real_time_factor>1.0</real_time_factor>
  <real_time_update_rate>1000</real_time_update_rate>

  <!-- ODE-specific -->
  <ode>
    <solver>
      <type>quick</type>
      <iters>50</iters>
      <sor>1.3</sor>
    </solver>
    <constraints>
      <cfm>0.0</cfm>
      <erp>0.2</erp>
      <contact_max_correcting_vel>100.0</contact_max_correcting_vel>
      <contact_surface_layer>0.001</contact_surface_layer>
    </constraints>
  </ode>
</physics>
```

### Material Properties

```xml
<!-- Friction and restitution -->
<collision name="collision">
  <geometry>
    <box><size>1 1 1</size></box>
  </geometry>
  <surface>
    <friction>
      <ode>
        <mu>0.8</mu>
        <mu2>0.8</mu2>
      </ode>
    </friction>
    <bounce>
      <restitution_coefficient>0.1</restitution_coefficient>
    </bounce>
    <contact>
      <ode>
        <kp>1000000.0</kp>
        <kd>1.0</kd>
        <max_vel>0.01</max_vel>
        <min_depth>0.001</min_depth>
      </ode>
    </contact>
  </surface>
</collision>
```

## 🎯 Week 4 Capstone: Warehouse Navigation

**Objective**: Simulate autonomous navigation in a warehouse environment.

### Requirements

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

1. **Custom World:**
   - 20m × 20m warehouse
   - Shelving units (static obstacles)
   - Dynamic obstacles (moving boxes)
   - Loading dock area

2. **Robot Configuration:**
   - Differential drive mobile base
   - 2D LiDAR (360° coverage)
   - RGB-D camera
   - IMU sensor

3. **Navigation Tasks:**
   - Start at (0, 0)
   - Navigate to waypoint (10, 5)
   - Avoid obstacles
   - Report completion time

4. **Deliverables:**
   - World SDF file
   - Robot URDF with sensors
   - Launch file
   - Video demonstration (1-2 min)

</div>

### Grading Rubric

- World design and complexity (20%)
- Robot model accuracy (20%)
- Sensor configuration (20%)
- Successful navigation (25%)
- Code quality and documentation (15%)

## 📚 Additional Resources

- [Gazebo Tutorials](https://gazebosim.org/docs/fortress/tutorials)
- [SDF Specification](http://sdformat.org/spec)
- [ROS 2 Gazebo Integration](https://github.com/gazebosim/ros_gz)

## ✅ Week 4 Checklist

- [ ] Gazebo Fortress installed and running
- [ ] Created custom SDF world
- [ ] Built URDF robot model
- [ ] Added LiDAR, camera, IMU sensors
- [ ] Configured ROS 2 bridge
- [ ] Completed warehouse navigation capstone

## 🚦 Navigation

<div style={{display: 'flex', justifyContent: 'space-between', marginTop: '3rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

<div>
**Previous**: [Module 2 Overview](./overview.md)
</div>

<div>
**Next**: [Week 5: Unity for Robotics →](./week5.md)
</div>

</div>
