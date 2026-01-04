---
sidebar_position: 3
title: Week 2 - Communication Patterns (Topics, Services, Actions)
description: Master ROS 2's three communication paradigms for building complex multi-node robotic systems
---

# Week 2: Communication Patterns - Topics, Services, Actions

<div style={{backgroundColor: '#0B202B', padding: '2rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

## This Week's Mission

Move beyond basic publishers and subscribers to master all three ROS 2 communication patterns. You'll build a multi-sensor robot system that fuses data from cameras and LiDAR using topics, queries system state with services, and executes long-running tasks with actions.

</div>

## 📋 Weekly Overview

```mermaid
gantt
    title Week 2 Learning Path
    dateFormat  HH:mm
    axisFormat %H:%M

    section Day 1-2
    Deep Dive: Topics & QoS       :active, 00:00, 4h
    C++ Publisher/Subscriber      :active, 04:00, 3h

    section Day 3-4
    Services: Request/Reply       :active, 07:00, 4h
    Parameters & Configuration    :active, 11:00, 2h

    section Day 5-7
    Actions: Goal-Based Tasks     :active, 13:00, 5h
    Multi-Sensor Fusion Project   :active, 18:00, 6h
```

## 🔄 Part 1: Topics Deep Dive

### Understanding Quality of Service (QoS)

ROS 2's DDS middleware provides fine-grained control over message delivery through QoS policies. Unlike ROS 1's simple TCP connections, QoS lets you optimize for different scenarios.

```mermaid
graph TB
    A[QoS Profile] --> B[Reliability]
    A --> C[Durability]
    A --> D[History]
    A --> E[Deadline]

    B --> F[Best Effort<br/>Fast, lossy]
    B --> G[Reliable<br/>Guaranteed, slower]

    C --> H[Volatile<br/>New subs miss old data]
    C --> I[Transient Local<br/>New subs get history]

    D --> J[Keep Last N<br/>Bounded buffer]
    D --> K[Keep All<br/>Unlimited buffer]

    style A fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style F fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
    style G fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
    style H fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
    style I fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
```

### QoS Profiles in Action

<div style={{backgroundColor: '#0B202B', padding: '1.5rem', borderRadius: '8px', border: '2px solid #6DDAF1', marginTop: '1rem'}}>

| Profile | Reliability | Durability | Use Case |
|---------|-------------|------------|----------|
| **Sensor Data** | Best Effort | Volatile | Camera streams (30 Hz), LiDAR |
| **Parameters** | Reliable | Transient Local | Configuration settings |
| **Commands** | Reliable | Volatile | Robot control messages |
| **System State** | Reliable | Transient Local | Odometry, diagnostics |

</div>

### Creating QoS-Aware Publishers

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from rclpy.qos import QoSProfile, ReliabilityPolicy, HistoryPolicy
from sensor_msgs.msg import Image
import numpy as np
from cv_bridge import CvBridge

class CameraPublisher(Node):
    """
    High-frequency camera publisher with sensor QoS.
    """

    def __init__(self):
        super().__init__('camera_publisher')

        # Define sensor-appropriate QoS
        qos_profile = QoSProfile(
            reliability=ReliabilityPolicy.BEST_EFFORT,  # Lossy OK
            history=HistoryPolicy.KEEP_LAST,
            depth=10  # Keep last 10 frames
        )

        self.publisher_ = self.create_publisher(
            Image,
            'camera/image_raw',
            qos_profile
        )

        self.timer = self.create_timer(0.033, self.publish_frame)  # 30 Hz
        self.bridge = CvBridge()
        self.frame_count = 0

        self.get_logger().info('Camera publisher started at 30 Hz')

    def publish_frame(self):
        """
        Simulate camera frame generation.
        """
        # Generate synthetic 640x480 RGB frame
        frame = np.random.randint(0, 255, (480, 640, 3), dtype=np.uint8)

        msg = self.bridge.cv2_to_imgmsg(frame, encoding='rgb8')
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.header.frame_id = 'camera_link'

        self.publisher_.publish(msg)
        self.frame_count += 1

        if self.frame_count % 90 == 0:  # Log every 3 seconds
            self.get_logger().info(f'Published {self.frame_count} frames')


def main():
    rclpy.init()
    node = CameraPublisher()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

### C++ Publisher with QoS

Create `sensor_publisher.cpp`:

```cpp
#include <rclcpp/rclcpp.hpp>
#include <sensor_msgs/msg/laser_scan.hpp>
#include <chrono>
#include <cmath>

using namespace std::chrono_literals;

class LidarPublisher : public rclcpp::Node
{
public:
    LidarPublisher() : Node("lidar_publisher"), scan_count_(0)
    {
        // Configure sensor QoS
        auto qos = rclcpp::QoS(rclcpp::KeepLast(10))
                       .best_effort()
                       .durability_volatile();

        publisher_ = this->create_publisher<sensor_msgs::msg::LaserScan>(
            "scan", qos);

        timer_ = this->create_wall_timer(
            100ms, std::bind(&LidarPublisher::publish_scan, this));

        RCLCPP_INFO(this->get_logger(), "LiDAR publisher started at 10 Hz");
    }

private:
    void publish_scan()
    {
        auto scan = sensor_msgs::msg::LaserScan();

        // LiDAR configuration
        scan.header.stamp = this->now();
        scan.header.frame_id = "laser_frame";

        scan.angle_min = -M_PI;
        scan.angle_max = M_PI;
        scan.angle_increment = M_PI / 180.0;  // 1 degree
        scan.range_min = 0.1;
        scan.range_max = 10.0;

        // Generate 360 range measurements
        scan.ranges.resize(360);
        for (int i = 0; i < 360; ++i) {
            // Simulate circular obstacle at 2m
            scan.ranges[i] = 2.0 + 0.5 * std::sin(scan_count_ * 0.1);
        }

        publisher_->publish(scan);
        scan_count_++;

        if (scan_count_ % 100 == 0) {
            RCLCPP_INFO(this->get_logger(), "Published %d scans", scan_count_);
        }
    }

    rclcpp::Publisher<sensor_msgs::msg::LaserScan>::SharedPtr publisher_;
    rclcpp::TimerBase::SharedPtr timer_;
    int scan_count_;
};

int main(int argc, char** argv)
{
    rclcpp::init(argc, argv);
    rclcpp::spin(std::make_shared<LidarPublisher>());
    rclcpp::shutdown();
    return 0;
}
```

### Topic Introspection

```bash
# Check QoS of a topic
ros2 topic info /camera/image_raw --verbose

# Output:
# Type: sensor_msgs/msg/Image
# Publisher count: 1
# Subscription count: 0
#
# QoS profile:
#   Reliability: BEST_EFFORT
#   Durability: VOLATILE
#   History (Depth): KEEP_LAST (10)

# Monitor message rate
ros2 topic hz /scan

# Echo with custom QoS (match publisher)
ros2 topic echo /scan \
  --qos-reliability best_effort \
  --qos-durability volatile
```

## 🔌 Part 2: Services - Request/Reply Pattern

### When to Use Services vs Topics

```mermaid
flowchart TD
    A{Need Response?} --> |No| B[Use Topic]
    A --> |Yes| C{Real-time?}

    C --> |Yes, &lt;1s| D[Use Service]
    C --> |No, >1s| E[Use Action]

    B --> F[Examples: Sensor data,<br/>robot state, diagnostics]
    D --> G[Examples: Get map,<br/>trigger snapshot,<br/>reset odometry]
    E --> H[Examples: Navigation,<br/>object grasping,<br/>trajectory execution]

    style A fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style C fill:#6DDAF1,stroke:#0B202B,color:#0B202B
```

### Creating a Custom Service

Define service in `my_robot_interfaces/srv/GetRobotState.srv`:

```
# Request
string component  # "battery", "motors", "sensors"
---
# Response
bool is_healthy
float32 value
string message
```

### Service Server Implementation

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from my_robot_interfaces.srv import GetRobotState
import random

class RobotStateServer(Node):
    """
    Service server providing robot component status.
    """

    def __init__(self):
        super().__init__('robot_state_server')

        self.srv = self.create_service(
            GetRobotState,
            'get_robot_state',
            self.handle_state_request
        )

        # Simulate robot state
        self.battery_level = 85.0
        self.motor_temps = {'left': 45.2, 'right': 47.8}

        self.get_logger().info('Robot state service ready')

    def handle_state_request(self, request, response):
        """
        Process state query and return component status.
        """
        component = request.component
        self.get_logger().info(f'State request for: {component}')

        if component == 'battery':
            self.battery_level -= random.uniform(0.1, 0.5)  # Drain
            response.is_healthy = self.battery_level > 20.0
            response.value = self.battery_level
            response.message = f'Battery at {self.battery_level:.1f}%'

        elif component == 'motors':
            avg_temp = sum(self.motor_temps.values()) / len(self.motor_temps)
            response.is_healthy = avg_temp < 60.0
            response.value = avg_temp
            response.message = f'Motors avg temp: {avg_temp:.1f}°C'

        elif component == 'sensors':
            response.is_healthy = True
            response.value = 100.0
            response.message = 'All sensors operational'

        else:
            response.is_healthy = False
            response.value = 0.0
            response.message = f'Unknown component: {component}'

        return response


def main():
    rclpy.init()
    node = RobotStateServer()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

### Service Client

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from my_robot_interfaces.srv import GetRobotState

class RobotStateClient(Node):
    """
    Client that periodically queries robot state.
    """

    def __init__(self):
        super().__init__('robot_state_client')

        self.client = self.create_client(GetRobotState, 'get_robot_state')

        # Wait for service to be available
        while not self.client.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Waiting for robot_state service...')

        self.timer = self.create_timer(5.0, self.check_battery)

    def check_battery(self):
        """
        Query battery status every 5 seconds.
        """
        request = GetRobotState.Request()
        request.component = 'battery'

        future = self.client.call_async(request)
        future.add_done_callback(self.handle_response)

    def handle_response(self, future):
        """
        Process service response.
        """
        try:
            response = future.result()
            status = '✓ OK' if response.is_healthy else '✗ WARNING'
            self.get_logger().info(
                f'{status} | {response.message} ({response.value:.1f})'
            )
        except Exception as e:
            self.get_logger().error(f'Service call failed: {e}')


def main():
    rclpy.init()
    node = RobotStateClient()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

### Testing Services

```bash
# List available services
ros2 service list

# Check service type
ros2 service type /get_robot_state

# Call service from command line
ros2 service call /get_robot_state my_robot_interfaces/srv/GetRobotState \
  "{component: 'battery'}"

# Output:
# waiting for service to become available...
# requester: making request: my_robot_interfaces.srv.GetRobotState_Request(component='battery')
#
# response:
# my_robot_interfaces.srv.GetRobotState_Response(is_healthy=True, value=84.3, message='Battery at 84.3%')
```

## ⚡ Part 3: Actions - Long-Running Tasks

### Action Architecture

```mermaid
sequenceDiagram
    participant Client
    participant Server
    participant Robot

    Client->>Server: Send Goal (navigate to waypoint)
    Server->>Client: Goal Accepted

    loop Until complete
        Server->>Robot: Execute navigation
        Robot->>Server: Current position
        Server->>Client: Feedback (distance remaining)
    end

    Server->>Client: Result (success/failure)

    Note over Client,Server: Client can cancel anytime
```

### Action Definition

Define action in `my_robot_interfaces/action/NavigateToGoal.action`:

```
# Goal
float32 target_x
float32 target_y
---
# Result
bool success
float32 final_x
float32 final_y
float32 distance_error
---
# Feedback
float32 current_x
float32 current_y
float32 distance_remaining
float32 eta_seconds
```

### Action Server

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from rclpy.action import ActionServer, CancelResponse, GoalResponse
from my_robot_interfaces.action import NavigateToGoal
import time
import math

class NavigationActionServer(Node):
    """
    Action server for robot navigation with feedback.
    """

    def __init__(self):
        super().__init__('navigation_action_server')

        self._action_server = ActionServer(
            self,
            NavigateToGoal,
            'navigate_to_goal',
            execute_callback=self.execute_callback,
            goal_callback=self.goal_callback,
            cancel_callback=self.cancel_callback
        )

        # Robot state
        self.current_x = 0.0
        self.current_y = 0.0
        self.velocity = 0.5  # m/s

        self.get_logger().info('Navigation action server ready')

    def goal_callback(self, goal_request):
        """
        Accept or reject incoming goals.
        """
        self.get_logger().info(
            f'Received goal: ({goal_request.target_x}, {goal_request.target_y})'
        )

        # Could reject unreachable goals here
        distance = math.sqrt(
            (goal_request.target_x - self.current_x)**2 +
            (goal_request.target_y - self.current_y)**2
        )

        if distance > 10.0:
            self.get_logger().warn(f'Goal too far ({distance:.1f}m), rejecting')
            return GoalResponse.REJECT

        return GoalResponse.ACCEPT

    def cancel_callback(self, goal_handle):
        """
        Handle cancellation requests.
        """
        self.get_logger().info('Cancellation requested')
        return CancelResponse.ACCEPT

    async def execute_callback(self, goal_handle):
        """
        Execute navigation with periodic feedback.
        """
        self.get_logger().info('Executing navigation...')

        feedback_msg = NavigateToGoal.Feedback()
        target_x = goal_handle.request.target_x
        target_y = goal_handle.request.target_y

        # Navigate in small steps
        while True:
            # Calculate remaining distance
            dx = target_x - self.current_x
            dy = target_y - self.current_y
            distance = math.sqrt(dx**2 + dy**2)

            # Check if reached goal
            if distance < 0.1:
                self.get_logger().info('Goal reached!')
                break

            # Check if cancelled
            if goal_handle.is_cancel_requested:
                goal_handle.canceled()
                self.get_logger().info('Navigation cancelled')
                result = NavigateToGoal.Result()
                result.success = False
                result.final_x = self.current_x
                result.final_y = self.current_y
                result.distance_error = distance
                return result

            # Move towards goal
            step_size = min(self.velocity * 0.5, distance)  # 0.5s steps
            self.current_x += (dx / distance) * step_size
            self.current_y += (dy / distance) * step_size

            # Publish feedback
            feedback_msg.current_x = self.current_x
            feedback_msg.current_y = self.current_y
            feedback_msg.distance_remaining = distance
            feedback_msg.eta_seconds = distance / self.velocity

            goal_handle.publish_feedback(feedback_msg)
            time.sleep(0.5)

        # Success
        goal_handle.succeed()
        result = NavigateToGoal.Result()
        result.success = True
        result.final_x = self.current_x
        result.final_y = self.current_y
        result.distance_error = 0.0

        return result


def main():
    rclpy.init()
    node = NavigationActionServer()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

### Action Client

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from rclpy.action import ActionClient
from my_robot_interfaces.action import NavigateToGoal

class NavigationActionClient(Node):
    """
    Client that sends navigation goals and monitors progress.
    """

    def __init__(self):
        super().__init__('navigation_action_client')

        self._action_client = ActionClient(
            self,
            NavigateToGoal,
            'navigate_to_goal'
        )

    def send_goal(self, x, y):
        """
        Send navigation goal and set up callbacks.
        """
        self.get_logger().info(f'Sending goal: ({x}, {y})')

        goal_msg = NavigateToGoal.Goal()
        goal_msg.target_x = x
        goal_msg.target_y = y

        self._action_client.wait_for_server()

        self._send_goal_future = self._action_client.send_goal_async(
            goal_msg,
            feedback_callback=self.feedback_callback
        )

        self._send_goal_future.add_done_callback(self.goal_response_callback)

    def goal_response_callback(self, future):
        """
        Handle goal acceptance/rejection.
        """
        goal_handle = future.result()

        if not goal_handle.accepted:
            self.get_logger().error('Goal rejected!')
            return

        self.get_logger().info('Goal accepted, navigating...')

        self._get_result_future = goal_handle.get_result_async()
        self._get_result_future.add_done_callback(self.get_result_callback)

    def feedback_callback(self, feedback_msg):
        """
        Process periodic feedback.
        """
        feedback = feedback_msg.feedback
        self.get_logger().info(
            f'Position: ({feedback.current_x:.2f}, {feedback.current_y:.2f}) | '
            f'Remaining: {feedback.distance_remaining:.2f}m | '
            f'ETA: {feedback.eta_seconds:.1f}s'
        )

    def get_result_callback(self, future):
        """
        Handle final result.
        """
        result = future.result().result

        if result.success:
            self.get_logger().info(
                f'✓ SUCCESS! Final position: ({result.final_x:.2f}, {result.final_y:.2f})'
            )
        else:
            self.get_logger().error(
                f'✗ FAILED! Distance error: {result.distance_error:.2f}m'
            )


def main():
    rclpy.init()
    node = NavigationActionClient()

    # Send goal to (5, 3)
    node.send_goal(5.0, 3.0)

    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

## 🎛️ Part 4: Parameters for Runtime Configuration

### Declaring and Using Parameters

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node

class ConfigurableNode(Node):
    """
    Node with runtime-configurable parameters.
    """

    def __init__(self):
        super().__init__('configurable_node')

        # Declare parameters with defaults
        self.declare_parameter('publish_rate', 10.0)
        self.declare_parameter('topic_name', 'data')
        self.declare_parameter('enable_logging', True)

        # Get parameter values
        rate = self.get_parameter('publish_rate').value
        topic = self.get_parameter('topic_name').value
        self.log_enabled = self.get_parameter('enable_logging').value

        self.get_logger().info(
            f'Config: rate={rate} Hz, topic={topic}, logging={self.log_enabled}'
        )

        # Add parameter change callback
        self.add_on_set_parameters_callback(self.parameter_callback)

    def parameter_callback(self, params):
        """
        Handle runtime parameter changes.
        """
        for param in params:
            self.get_logger().info(
                f'Parameter changed: {param.name} = {param.value}'
            )

        return rclpy.parameter.SetParametersResult(successful=True)


def main():
    rclpy.init()
    node = ConfigurableNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

### Parameter CLI Operations

```bash
# List node parameters
ros2 param list /configurable_node

# Get parameter value
ros2 param get /configurable_node publish_rate

# Set parameter at runtime
ros2 param set /configurable_node publish_rate 20.0

# Dump all parameters to file
ros2 param dump /configurable_node > config.yaml

# Load parameters from file
ros2 param load /configurable_node config.yaml
```

## 🎯 Week 2 Capstone: Multi-Sensor Fusion System

**Objective**: Build a system that combines camera and LiDAR data using all three communication patterns.

### Architecture

```mermaid
graph TB
    A[Camera Node<br/>Topic: /camera/image] --> D[Fusion Node<br/>Combines sensor data]
    B[LiDAR Node<br/>Topic: /scan] --> D

    D --> E[Object Detector<br/>Topic: /objects]

    F[State Service<br/>Service: /get_system_state] --> D
    D --> G[Calibration Action<br/>Action: /calibrate_sensors]

    style D fill:#6DDAF1,stroke:#0B202B,color:#0B202B
    style A fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
    style B fill:#0B202B,stroke:#6DDAF1,color:#6DDAF1
```

### Requirements

1. **Camera Publisher** (from Part 1)
2. **LiDAR Publisher** (C++ from Part 1)
3. **Fusion Subscriber** (subscribe to both topics)
4. **State Service** (battery, sensor health)
5. **Calibration Action** (long-running sensor alignment)

### Grading Rubric

- Topics publish at correct rates with QoS (30%)
- Service responds with valid state data (20%)
- Action provides feedback during execution (20%)
- Multi-node system launches cleanly (15%)
- Code quality and documentation (15%)

## 🐛 Debugging Multi-Node Systems

```bash
# Visualize entire computation graph
rqt_graph

# Monitor all topics simultaneously
ros2 topic list -t | xargs -I {} ros2 topic hz {}

# Check for QoS mismatches (common issue)
ros2 doctor --report

# Record all data for playback
ros2 bag record -a -o my_data

# Replay data
ros2 bag play my_data/
```

## 📚 Additional Resources

- [ROS 2 Services Tutorial](https://docs.ros.org/en/humble/Tutorials/Beginner-Client-Libraries/Writing-A-Simple-Py-Service-And-Client.html)
- [ROS 2 Actions Guide](https://docs.ros.org/en/humble/Tutorials/Intermediate/Writing-an-Action-Server-Client/Py.html)
- [QoS Documentation](https://docs.ros.org/en/humble/Concepts/About-Quality-of-Service-Settings.html)

## ✅ Week 2 Checklist

- [ ] Understand QoS policies and when to use each
- [ ] Write C++ publisher/subscriber
- [ ] Create custom service definition
- [ ] Implement service server and client
- [ ] Build action server with feedback
- [ ] Use parameters for configuration
- [ ] Complete multi-sensor fusion capstone

## 🚦 Navigation

<div style={{display: 'flex', justifyContent: 'space-between', marginTop: '3rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

<div>
**Previous**: [Week 1: Installation & Basics](./week1.md)
</div>

<div>
**Next**: [Week 3: Packages & Launch Files →](./week3.md)
</div>

</div>
