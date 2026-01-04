---
sidebar_position: 2
title: Week 1 - ROS 2 Installation & First Nodes
description: Install ROS 2 Humble, learn CLI tools, and create your first publisher/subscriber nodes
---

# Week 1: ROS 2 Installation & First Nodes

<div style={{backgroundColor: '#0B202B', padding: '2rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

## This Week's Mission

Transform your Ubuntu machine into a robotics development environment. By Friday, you'll have written your first ROS 2 nodes and controlled a virtual turtle robot through code.

</div>

## 📋 Weekly Overview

```mermaid
gantt
    title Week 1 Learning Path
    dateFormat  HH:mm
    axisFormat %H:%M

    section Day 1-2
    Install ROS 2 Humble       :active, 00:00, 3h
    CLI Tools Mastery         :active, 03:00, 2h

    section Day 3-4
    First Python Node         :active, 05:00, 4h
    Pub/Sub Pattern          :active, 09:00, 3h

    section Day 5-7
    Turtlesim Project        :active, 12:00, 6h
    Testing & Debugging      :active, 18:00, 2h
```

## 🔧 Part 1: Installing ROS 2 Humble

### System Requirements Check

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

```bash
# Check Ubuntu version (must be 22.04)
lsb_release -a

# Expected output:
# Distributor ID: Ubuntu
# Description:    Ubuntu 22.04.3 LTS
# Release:        22.04
# Codename:       jammy

# Check available disk space (need 10+ GB)
df -h /

# Check locale (must be UTF-8)
locale
```

</div>

### Installation Steps

#### Step 1: Set Up Sources

```bash
# Ensure universe repository is enabled
sudo apt install software-properties-common
sudo add-apt-repository universe

# Add ROS 2 GPG key
sudo apt update && sudo apt install curl -y
sudo curl -sSL https://raw.githubusercontent.com/ros/rosdistro/master/ros.key \
  -o /usr/share/keyrings/ros-archive-keyring.gpg

# Add repository to sources list
echo "deb [arch=$(dpkg --print-architecture) \
signed-by=/usr/share/keyrings/ros-archive-keyring.gpg] \
http://packages.ros.org/ros2/ubuntu $(. /etc/os-release && echo $UBUNTU_CODENAME) main" \
| sudo tee /etc/apt/sources.list.d/ros2.list > /dev/null
```

#### Step 2: Install ROS 2 Packages

```bash
# Update package index
sudo apt update
sudo apt upgrade

# Install ROS 2 Humble Desktop (full installation)
sudo apt install ros-humble-desktop -y

# Install development tools
sudo apt install ros-dev-tools -y

# This installs:
# - rclpy (Python client library)
# - rclcpp (C++ client library)
# - RViz2 (3D visualization)
# - rqt (GUI tools)
# - colcon (build tool)
```

:::tip Installation Time
This will download ~1.5 GB and take 15-30 minutes depending on your internet speed. Perfect time for a coffee break! ☕
:::

#### Step 3: Environment Setup

```bash
# Source ROS 2 setup file (temporary, for current terminal)
source /opt/ros/humble/setup.bash

# Make it permanent by adding to bashrc
echo "source /opt/ros/humble/setup.bash" >> ~/.bashrc

# Reload bashrc
source ~/.bashrc

# Verify installation
ros2 --help
```

### Installation Verification

```mermaid
graph TD
    A[Installation Complete] --> B{Run 'ros2 --help'}
    B -->|Success| C[✅ Proceed to CLI Tools]
    B -->|Error| D[Check Steps]

    D --> E{Missing packages?}
    E -->|Yes| F[Re-run apt install]
    E -->|No| G{Environment sourced?}

    G -->|No| H[source /opt/ros/humble/setup.bash]
    G -->|Yes| I[Check ROS Answers forum]

    style C fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style F fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
    style H fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
```

## 🖥️ Part 2: ROS 2 CLI Mastery

### The `ros2` Command Structure

```bash
ros2 <command> <subcommand> [options]
```

### Essential CLI Commands

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

| Command | Purpose | Example |
|---------|---------|---------|
| **ros2 run** | Launch a node | `ros2 run turtlesim turtlesim_node` |
| **ros2 topic** | Inspect/interact with topics | `ros2 topic list` |
| **ros2 node** | Inspect running nodes | `ros2 node info /turtlesim` |
| **ros2 service** | Call services | `ros2 service call /spawn ...` |
| **ros2 param** | Get/set parameters | `ros2 param get /node_name param` |
| **ros2 bag** | Record/replay data | `ros2 bag record -a` |

</div>

### Hands-On: Turtlesim Demo

```mermaid
sequenceDiagram
    participant User
    participant Terminal1
    participant Terminal2
    participant Turtlesim

    User->>Terminal1: ros2 run turtlesim turtlesim_node
    Terminal1->>Turtlesim: Start turtle window
    User->>Terminal2: ros2 run turtlesim turtle_teleop_key
    Terminal2->>Turtlesim: Send velocity commands
    Turtlesim->>Turtlesim: Turtle moves!
```

**Terminal 1:**
```bash
ros2 run turtlesim turtlesim_node
```

**Terminal 2 (new tab with Ctrl+Shift+T):**
```bash
ros2 run turtlesim turtle_teleop_key
```

Use arrow keys to move the turtle!

### Introspecting the System

```bash
# List all active nodes
ros2 node list

# Output:
# /turtlesim
# /teleop_turtle

# List all topics
ros2 topic list

# Output:
# /parameter_events
# /rosout
# /turtle1/cmd_vel
# /turtle1/color_sensor
# /turtle1/pose

# Echo turtle position in real-time
ros2 topic echo /turtle1/pose

# View topic details
ros2 topic info /turtle1/cmd_vel
```

### Visualizing the Computation Graph

```bash
# Install rqt_graph if not already installed
sudo apt install ros-humble-rqt-graph

# Launch visualization
rqt_graph
```

```mermaid
graph LR
    A[/teleop_turtle] -->|/turtle1/cmd_vel| B[/turtlesim]

    style A fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style B fill:#6DDAF1,stroke:#0B202B,color:#0B202B
```

## 🐍 Part 3: Your First Python Node

### Creating a Workspace

```bash
# Create workspace directory
mkdir -p ~/ros2_ws/src
cd ~/ros2_ws/src

# Create a Python package
ros2 pkg create --build-type ament_python my_first_package \
  --dependencies rclpy std_msgs

# Package structure:
# my_first_package/
# ├── my_first_package/
# │   └── __init__.py
# ├── package.xml
# ├── setup.py
# ├── setup.cfg
# └── resource/
```

### Publisher Node: Sending Messages

Create `~/ros2_ws/src/my_first_package/my_first_package/publisher_node.py`:

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from std_msgs.msg import String


class MinimalPublisher(Node):
    """
    A simple publisher that sends Hello World messages.
    """

    def __init__(self):
        super().__init__('minimal_publisher')

        # Create publisher
        self.publisher_ = self.create_publisher(String, 'topic', 10)

        # Set timer to publish every 0.5 seconds (2 Hz)
        timer_period = 0.5
        self.timer = self.create_timer(timer_period, self.timer_callback)

        self.i = 0
        self.get_logger().info('Publisher node started!')

    def timer_callback(self):
        """
        Callback function executed by timer.
        """
        msg = String()
        msg.data = f'Hello World: {self.i}'

        self.publisher_.publish(msg)
        self.get_logger().info(f'Publishing: "{msg.data}"')

        self.i += 1


def main(args=None):
    rclpy.init(args=args)

    minimal_publisher = MinimalPublisher()

    try:
        rclpy.spin(minimal_publisher)
    except KeyboardInterrupt:
        pass

    minimal_publisher.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

### Subscriber Node: Receiving Messages

Create `~/ros2_ws/src/my_first_package/my_first_package/subscriber_node.py`:

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from std_msgs.msg import String


class MinimalSubscriber(Node):
    """
    A simple subscriber that listens to String messages.
    """

    def __init__(self):
        super().__init__('minimal_subscriber')

        # Create subscription
        self.subscription = self.create_subscription(
            String,
            'topic',
            self.listener_callback,
            10
        )

        self.get_logger().info('Subscriber node started!')

    def listener_callback(self, msg):
        """
        Callback function executed when message received.
        """
        self.get_logger().info(f'I heard: "{msg.data}"')


def main(args=None):
    rclpy.init(args=args)

    minimal_subscriber = MinimalSubscriber()

    try:
        rclpy.spin(minimal_subscriber)
    except KeyboardInterrupt:
        pass

    minimal_subscriber.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

### Configuring Entry Points

Edit `~/ros2_ws/src/my_first_package/setup.py`:

```python
from setuptools import setup

package_name = 'my_first_package'

setup(
    name=package_name,
    version='0.0.1',
    packages=[package_name],
    data_files=[
        ('share/ament_index/resource_index/packages',
            ['resource/' + package_name]),
        ('share/' + package_name, ['package.xml']),
    ],
    install_requires=['setuptools'],
    zip_safe=True,
    maintainer='your_name',
    maintainer_email='you@email.com',
    description='My first ROS 2 package',
    license='Apache License 2.0',
    tests_require=['pytest'],
    entry_points={
        'console_scripts': [
            'publisher = my_first_package.publisher_node:main',
            'subscriber = my_first_package.subscriber_node:main',
        ],
    },
)
```

### Building the Package

```bash
# Go to workspace root
cd ~/ros2_ws

# Build all packages
colcon build

# Source the overlay
source install/setup.bash

# Verify build
ros2 pkg list | grep my_first_package
```

### Running Your Nodes

**Terminal 1:**
```bash
source ~/ros2_ws/install/setup.bash
ros2 run my_first_package publisher
```

**Terminal 2:**
```bash
source ~/ros2_ws/install/setup.bash
ros2 run my_first_package subscriber
```

**Expected Output:**

```
# Terminal 1 (Publisher):
[INFO] [1234567890.123456789] [minimal_publisher]: Publisher node started!
[INFO] [1234567890.623456789] [minimal_publisher]: Publishing: "Hello World: 0"
[INFO] [1234567891.123456789] [minimal_publisher]: Publishing: "Hello World: 1"

# Terminal 2 (Subscriber):
[INFO] [1234567890.234567890] [minimal_subscriber]: Subscriber node started!
[INFO] [1234567890.634567890] [minimal_subscriber]: I heard: "Hello World: 0"
[INFO] [1234567891.134567890] [minimal_subscriber]: I heard: "Hello World: 1"
```

## 📊 Data Flow Visualization

```mermaid
sequenceDiagram
    participant Publisher
    participant DDS_Middleware
    participant Subscriber

    loop Every 0.5 seconds
        Publisher->>Publisher: Create String message
        Publisher->>DDS_Middleware: Publish to 'topic'
        DDS_Middleware->>Subscriber: Forward message
        Subscriber->>Subscriber: Process via callback
        Subscriber->>Subscriber: Log to console
    end
```

## 🧪 Lab 1: Custom Message Publisher

**Challenge**: Modify the publisher to send your own custom messages.

**Task**:
1. Change message content to include: name, count, timestamp
2. Add color styling to console output
3. Make publish rate adjustable via parameter

<details>
<summary>💡 Hint</summary>

```python
import time

msg.data = f'[{time.time()}] Message #{self.i} from {self.get_name()}'
```

</details>

## 🧪 Lab 2: Topic Remapping

**Challenge**: Run two publishers on different topics, one subscriber listening to both.

```bash
# Publisher 1 on /topic_a
ros2 run my_first_package publisher --ros-args -r topic:=topic_a

# Publisher 2 on /topic_b
ros2 run my_first_package publisher --ros-args -r topic:=topic_b

# Subscriber on /topic_a
ros2 run my_first_package subscriber --ros-args -r topic:=topic_a
```

## 🎯 Week 1 Capstone: Turtle Drawing Bot

**Objective**: Create a node that commands the turtle to draw shapes.

### Requirements:

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

1. **Shape Publisher**: Publish velocity commands to draw:
   - Square
   - Circle
   - Star

2. **Position Monitor**: Subscribe to `/turtle1/pose` and log coordinates

3. **Color Changer**: Call `/turtle1/set_pen` service to change drawing color

4. **Reset Function**: Call `/reset` service to clear the screen

</div>

### Architecture:

```mermaid
graph TB
    A[Your Shape Node] -->|geometry_msgs/Twist| B[/turtle1/cmd_vel]
    B --> C[Turtlesim Node]

    C -->|turtlesim/Pose| D[/turtle1/pose]
    D --> A

    A -->|Service Call| E[/turtle1/set_pen]
    A -->|Service Call| F[/reset]

    style A fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style C fill:#6DDAF1,stroke:#0B202B,color:#0B202B
```

### Starter Code:

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist
import math


class TurtleDrawer(Node):
    def __init__(self):
        super().__init__('turtle_drawer')

        self.publisher = self.create_publisher(Twist, '/turtle1/cmd_vel', 10)
        self.timer = self.create_timer(0.1, self.draw_circle)

        self.get_logger().info('Turtle Drawer started! Drawing a circle...')

    def draw_circle(self):
        msg = Twist()
        msg.linear.x = 2.0  # Forward speed
        msg.angular.z = 1.0  # Rotation speed (rad/s)

        self.publisher.publish(msg)


def main():
    rclpy.init()
    node = TurtleDrawer()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

**Your Task**: Extend this to draw multiple shapes with color changes!

## 🐛 Common Issues & Solutions

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

### Issue 1: "ros2: command not found"

**Solution**:
```bash
source /opt/ros/humble/setup.bash
# Or add to ~/.bashrc permanently
```

### Issue 2: Package not found after build

**Solution**:
```bash
# Source the workspace overlay
source ~/ros2_ws/install/setup.bash
```

### Issue 3: Permission denied when running node

**Solution**:
```bash
chmod +x ~/ros2_ws/src/my_first_package/my_first_package/*.py
```

### Issue 4: Import errors (rclpy not found)

**Solution**:
```bash
# Ensure dependencies are installed
rosdep install --from-paths src --ignore-src -r -y
```

</div>

## 📚 Additional Resources

- [ROS 2 Humble Installation Guide](https://docs.ros.org/en/humble/Installation.html)
- [Writing a Simple Publisher/Subscriber (Python)](https://docs.ros.org/en/humble/Tutorials/Beginner-Client-Libraries/Writing-A-Simple-Py-Publisher-And-Subscriber.html)
- [Understanding ROS 2 Nodes](https://docs.ros.org/en/humble/Tutorials/Beginner-CLI-Tools/Understanding-ROS2-Nodes/Understanding-ROS2-Nodes.html)

## ✅ Week 1 Checklist

- [ ] ROS 2 Humble installed successfully
- [ ] Can run turtlesim and control it
- [ ] Understand `ros2` CLI commands
- [ ] Created first publisher/subscriber
- [ ] Built package with `colcon`
- [ ] Completed Turtle Drawing Bot capstone

## 🚦 Navigation

<div style={{display: 'flex', justifyContent: 'space-between', marginTop: '3rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

<div>
**Previous**: [Module 1 Overview](./overview.md)
</div>

<div>
**Next**: [Week 2: Topics, Services & Actions →](./week2.md)
</div>

</div>
