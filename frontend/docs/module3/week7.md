---
sidebar_position: 2
title: Week 7 - Isaac Sim Setup & Fundamentals
description: Install and master NVIDIA Isaac Sim for photorealistic robot simulation with ray tracing
---

# Week 7: Isaac Sim Setup & Fundamentals

<div style={{backgroundColor: '#0B202B', padding: '2rem', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

## This Week's Mission

Set up NVIDIA's most advanced robotics simulator. Master Omniverse-based Isaac Sim for ray-traced rendering, GPU physics, and synthetic dataset generation - capabilities impossible with CPU-only tools.

</div>

## 🔧 Part 1: Installation

### Prerequisites

```bash
# Check NVIDIA GPU
nvidia-smi

# Required: RTX 2060 or better
# Recommended: RTX 3080+, 10GB+ VRAM

# Update drivers (minimum 520.x)
sudo ubuntu-drivers autoinstall
sudo reboot
```

### Omniverse Launcher

1. Download: [nvidia.com/omniverse](https://www.nvidia.com/en-us/omniverse/)
2. Install: `chmod +x omniverse-launcher-linux.AppImage && ./omniverse-launcher-linux.AppImage`
3. **Exchange** tab → Search "Isaac Sim" → **Install**
4. Wait 20-30 minutes (8-12 GB download)

### First Launch

```bash
# From Omniverse Launcher: Launch Isaac Sim

# Or command line:
~/.local/share/ov/pkg/isaac_sim-*/isaac-sim.sh
```

**Expected:** Isaac Sim window opens with empty stage

## 🌍 Part 2: USD Scene Format

### Universal Scene Description (USD)

USD is Pixar's format adopted by Omniverse for robotics scenes.

**Create Simple Scene:**

```python
# In Isaac Sim: Window → Script Editor → Python

from pxr import Usd, UsdGeom, Gf

# Create stage
stage = omni.usd.get_context().get_stage()

# Add ground plane
UsdGeom.Mesh.Define(stage, "/World/Ground")
ground = stage.GetPrimAtPath("/World/Ground")
ground.GetAttribute("points").Set([
    (-10,-10,0), (10,-10,0), (10,10,0), (-10,10,0)
])
ground.GetAttribute("faceVertexIndices").Set([0,1,2,3])
ground.GetAttribute("faceVertexCounts").Set([4])

# Add cube
cube_path = "/World/Cube"
cube_geom = UsdGeom.Cube.Define(stage, cube_path)
cube_geom.CreateSizeAttr(1.0)
cube_geom.AddTranslateOp().Set(Gf.Vec3f(0, 0, 2))

print("Scene created!")
```

## 🤖 Part 3: Importing Robots

### From URDF

```python
import omni.isaac.core.utils.nucleus as nucleus
from omni.isaac.urdf import _urdf

# Import URDF
urdf_path = "/path/to/robot.urdf"
imported_robot = _urdf.acquire_urdf_interface().parse_urdf(
    urdf_path,
    "/World/Robot"
)

print(f"Robot imported at: {imported_robot}")
```

### Pre-built Assets

```python
# Access NVIDIA Nucleus server
nucleus.get_assets_root_path()

# Import warehouse
from omni.isaac.core.utils.stage import add_reference_to_stage

warehouse_usd = "omniverse://localhost/NVIDIA/Assets/Isaac/2023.1.1/Isaac/Environments/Simple_Warehouse/warehouse.usd"

add_reference_to_stage(
    usd_path=warehouse_usd,
    prim_path="/World/Warehouse"
)
```

## 📸 Part 4: Cameras & Sensors

### RGB Camera

```python
import omni.replicator.core as rep

# Create camera
camera = rep.create.camera(
    position=(3, 3, 3),
    look_at=(0, 0, 0)
)

# Render settings
render_product = rep.create.render_product(
    camera,
    resolution=(1280, 720)
)

# Attach writer for saving images
writer = rep.WriterRegistry.get("BasicWriter")
writer.initialize(
    output_dir="~/isaac_sim_data",
    rgb=True
)
writer.attach([render_product])

# Run once
rep.orchestrator.run()
```

### Depth Camera

```python
# Enable depth output
import omni.syntheticdata as sd

# Create viewport
viewport = omni.kit.viewport_legacy.get_default_viewport_window()

# Get depth data
depth = sd.sensors.get_depth_data(viewport)
print(f"Depth shape: {depth.shape}")
```

### LiDAR

```python
from omni.isaac.range_sensor import _range_sensor

# Create rotating LiDAR
lidar_path = "/World/Robot/Lidar"
result, lidar = omni.kit.commands.execute(
    "RangeSensorCreateLidar",
    path=lidar_path,
    parent="/World/Robot",
    min_range=0.4,
    max_range=100.0,
    draw_points=True,
    draw_lines=False,
    horizontal_fov=360.0,
    vertical_fov=30.0,
    horizontal_resolution=0.4,
    vertical_resolution=4.0,
    rotation_rate=20.0,  # Hz
    high_lod=False,
    yaw_offset=0.0,
    enable_semantics=False
)

print(f"LiDAR created: {result}")
```

## 🎲 Part 5: Synthetic Data Generation

### Domain Randomization

```python
import omni.replicator.core as rep

# Randomize object positions
def randomize_cubes():
    cubes = rep.get.prims(path_pattern="/World/Cube.*")

    with cubes:
        rep.modify.pose(
            position=rep.distribution.uniform((-2, -2, 0.5), (2, 2, 2)),
            rotation=rep.distribution.uniform((0, 0, 0), (360, 360, 360))
        )
    return cubes.node

# Randomize lighting
def randomize_lights():
    lights = rep.get.light(path_pattern="/World/Light.*")

    with lights:
        rep.modify.attribute(
            "intensity",
            rep.distribution.uniform(500, 3000)
        )
        rep.modify.attribute(
            "color",
            rep.distribution.uniform((0.8, 0.8, 0.8), (1.0, 1.0, 1.0))
        )
    return lights.node

# Register randomizers
rep.randomizer.register(randomize_cubes)
rep.randomizer.register(randomize_lights)

# Generate 100 frames
with rep.trigger.on_frame(num_frames=100):
    rep.randomizer.randomize_cubes()
    rep.randomizer.randomize_lights()

rep.orchestrator.run()
```

### Semantic Segmentation

```python
import omni.syntheticdata as sd

# Enable semantic segmentation
sd.SyntheticData.Get().set_instance_mapping_mode(
    sd.InstanceMappingMode.SEMANTIC
)

# Label objects
omni.kit.commands.execute(
    "AddSemanticLabel",
    prim_path="/World/Cube",
    semantic_label="cube"
)

# Capture segmented image
viewport = omni.kit.viewport_legacy.get_default_viewport_window()
semantic_data = sd.sensors.get_instance_data(viewport)
```

## 🚀 Part 6: Physics Simulation

### PhysX GPU Acceleration

```python
from pxr import PhysxSchema

# Get physics scene
stage = omni.usd.get_context().get_stage()
scene = PhysxSchema.PhysxSceneAPI.Apply(stage.GetPrimAtPath("/physicsScene"))

# Enable GPU acceleration
scene.CreateEnableGPUDynamicsAttr(True)
scene.CreateBroadphaseTypeAttr("GPU")
scene.CreateSolverTypeAttr("TGS")  # Temporal Gauss-Seidel

# Set timestep
scene.CreateTimeStepsPerSecondAttr(60)
```

### Adding Physics to Objects

```python
from pxr import UsdPhysics, PhysxSchema

# Make cube dynamic
cube = stage.GetPrimAtPath("/World/Cube")

# Add rigid body
UsdPhysics.RigidBodyAPI.Apply(cube)
rb = UsdPhysics.RigidBodyAPI(cube)

# Add collision shape
UsdPhysics.CollisionAPI.Apply(cube)
PhysxSchema.PhysxCollisionAPI.Apply(cube)

# Set mass
mass_api = UsdPhysics.MassAPI.Apply(cube)
mass_api.CreateMassAttr(1.0)
```

## 🎯 Week 7 Capstone: Warehouse Dataset Generator

**Objective**: Generate 1000+ labeled images for object detection training.

### Requirements

1. **Scene Setup:**
   - Simple warehouse environment
   - 10+ objects (boxes, cylinders, various colors)
   - Realistic lighting

2. **Domain Randomization:**
   - Object positions (random)
   - Object colors/textures
   - Lighting intensity
   - Camera viewpoint

3. **Data Collection:**
   - 1000 RGB images (1280x720)
   - Bounding boxes (COCO format JSON)
   - Semantic segmentation masks

4. **Deliverables:**
   - Isaac Sim scene file (.usd)
   - Replicator script (Python)
   - Dataset (images + annotations)
   - Sample visualization

### Starter Code

```python
import omni.replicator.core as rep
import omni.isaac.core.utils.nucleus as nucleus

# Setup scene
warehouse = nucleus.get_assets_root_path() + "/Isaac/Environments/Simple_Warehouse/warehouse.usd"
rep.create.from_usd(warehouse, semantics=[("class", "warehouse")])

# Create objects
def create_objects():
    for i in range(10):
        cube = rep.create.cube(
            position=rep.distribution.uniform((-3,-3,0.5), (3,3,2)),
            scale=rep.distribution.uniform(0.3, 0.7),
            semantics=[("class", "box")]
        )

        with cube:
            rep.modify.semantics([("class", f"box_{i}")])

create_objects()

# Randomize each frame
with rep.trigger.on_frame(num_frames=1000):
    with rep.create.group([rep.get.prims(semantics=[("class", "box.*")])]):
        rep.modify.pose(
            position=rep.distribution.uniform((-3,-3,0.5), (3,3,2)),
            rotation=rep.distribution.uniform((0,0,0), (360,360,360))
        )

# Setup camera
camera = rep.create.camera(
    position=rep.distribution.uniform((4,4,2), (6,6,3)),
    look_at="/World/Warehouse"
)

# Writer for COCO format
writer = rep.WriterRegistry.get("COCOWriter")
writer.initialize(output_dir="~/warehouse_dataset")
writer.attach([rep.create.render_product(camera, (1280, 720))])

# Run
rep.orchestrator.run()
```

## 📚 Resources

- [Isaac Sim Documentation](https://docs.omniverse.nvidia.com/app_isaacsim)
- [Replicator Tutorial](https://docs.omniverse.nvidia.com/extensions/latest/ext_replicator.html)

## ✅ Week 7 Checklist

- [ ] Isaac Sim installed and launched
- [ ] Created USD scene with primitives
- [ ] Imported robot from URDF
- [ ] Configured cameras and sensors
- [ ] Implemented domain randomization
- [ ] Generated synthetic dataset (1000+ images)

## 🚦 Navigation

<div style={{display: 'flex', justifyContent: 'space-between', marginTop: '3rem', padding: '1rem', backgroundColor: '#0B202B', borderRadius: '8px', border: '2px solid #6DDAF1'}}>

<div>
**Previous**: [Module 3 Overview](./overview.md)
</div>

<div>
**Next**: [Week 8: Isaac SDK →](./week8.md)
</div>

</div>
