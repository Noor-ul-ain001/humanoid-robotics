# Personalization Engine - Integration Example

This document shows how to add personalization to your course pages with real examples.

## Example 1: Simple Integration (Recommended)

The easiest way to add personalization to any page:

```tsx
// frontend/docs/module1/week1.md (or any .mdx file)
import PersonalizedContent from '@site/src/components/PersonalizedContent';

<PersonalizedContent>

# Week 1: ROS 2 Humble Installation

This week, you'll install ROS 2 Humble on your system.

## Prerequisites

- Ubuntu 22.04 LTS
- 4GB RAM minimum
- Internet connection

## Installation Steps

1. Set up sources list
2. Add ROS 2 GPG key
3. Install ROS 2 packages
4. Source the setup file

</PersonalizedContent>
```

That's it! The button appears automatically at the top.

## Example 2: Custom Positioning

If you want the button in a specific location:

```tsx
import PersonalizedContent from '@site/src/components/PersonalizedContent';

# Week 1: ROS 2 Installation

Some introduction text here...

<PersonalizedContent showButton={false}>

## Main Content Here

Your course content...

</PersonalizedContent>

{/* Button at the bottom instead */}
<PersonalizeButton content="Your content here" />
```

## Example 3: Manual Control

For full control over the personalization flow:

```tsx
import React, { useState } from 'react';
import PersonalizeButton from '@site/src/components/PersonalizeButton';
import PersonalizationModal from '@site/src/components/PersonalizationModal';

export default function CustomPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [personalized, setPersonalized] = useState('');
  const [summary, setSummary] = useState(null);
  const [profile, setProfile] = useState(null);

  const courseContent = `
# ROS 2 Installation Guide

## Step 1: Update System

\`\`\`bash
sudo apt update
sudo apt upgrade
\`\`\`

## Step 2: Add ROS 2 Repository

\`\`\`bash
sudo apt install software-properties-common
sudo add-apt-repository universe
\`\`\`

## Step 3: Install ROS 2

\`\`\`bash
sudo apt install ros-humble-desktop
\`\`\`
  `;

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <PersonalizeButton
          content={courseContent}
          onPersonalize={(content, summaryData, profileData, cached) => {
            setPersonalized(content);
            setSummary(summaryData);
            setProfile(profileData);
            setModalOpen(true);
          }}
        />
      </div>

      <div dangerouslySetInnerHTML={{ __html: courseContent }} />

      <PersonalizationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        originalContent={courseContent}
        personalizedContent={personalized}
        summary={summary}
        userProfile={profile}
      />
    </div>
  );
}
```

## Example 4: Add to All Pages (Theme Override)

To add personalization to ALL course pages automatically:

Create: `frontend/src/theme/DocItem/Layout/index.tsx`

```tsx
import React, { useState, useEffect } from 'react';
import Layout from '@theme-original/DocItem/Layout';
import PersonalizeButton from '@site/src/components/PersonalizeButton';
import PersonalizationModal from '@site/src/components/PersonalizationModal';
import { useAuth } from '@site/src/context/AuthContext';

export default function LayoutWrapper(props) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [personalizedContent, setPersonalizedContent] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [summary, setSummary] = useState(null);
  const [profile, setProfile] = useState(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    // Extract markdown content from the page
    const contentElement = document.querySelector('article.markdown');
    if (contentElement) {
      setOriginalContent(contentElement.textContent || '');
    }
  }, [props]);

  // Only show personalization button if user is logged in
  if (!isAuthenticated) {
    return <Layout {...props} />;
  }

  return (
    <>
      {/* Personalization Button */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          padding: '1rem',
          borderBottom: '1px solid var(--ifm-color-emphasis-300)',
          backgroundColor: 'var(--ifm-background-surface-color)',
        }}
      >
        <PersonalizeButton
          content={originalContent}
          onPersonalize={(content, summaryData, profileData, cached) => {
            setPersonalizedContent(content);
            setSummary(summaryData);
            setProfile(profileData);
            setIsModalOpen(true);
          }}
        />
      </div>

      {/* Original Page Content */}
      <Layout {...props} />

      {/* Personalization Modal */}
      <PersonalizationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        originalContent={originalContent}
        personalizedContent={personalizedContent}
        summary={summary}
        userProfile={profile}
      />
    </>
  );
}
```

## Example 5: Navbar Integration

Add personalization to the navbar alongside the translation button:

Create: `frontend/src/components/PersonalizeNavbarItem.tsx`

```tsx
import React, { useState, useEffect } from 'react';
import PersonalizeButton from './PersonalizeButton';
import PersonalizationModal from './PersonalizationModal';
import { useAuth } from '../context/AuthContext';

export default function PersonalizeNavbarItem() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [personalizedContent, setPersonalizedContent] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const contentElement = document.querySelector('article.markdown');
    if (contentElement) {
      setOriginalContent(contentElement.textContent || '');
    }
  }, []);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      <PersonalizeButton
        content={originalContent}
        onPersonalize={(content) => {
          setPersonalizedContent(content);
          setIsModalOpen(true);
        }}
        className="navbar__item"
      />

      <PersonalizationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        originalContent={originalContent}
        personalizedContent={personalizedContent}
      />
    </>
  );
}
```

Then register it in `frontend/src/theme/NavbarItem/ComponentTypes.tsx`:

```tsx
import ComponentTypes from '@theme-original/NavbarItem/ComponentTypes';
import PersonalizeNavbarItem from '@site/src/components/PersonalizeNavbarItem';

export default {
  ...ComponentTypes,
  'custom-personalize': PersonalizeNavbarItem,
};
```

And add to `docusaurus.config.ts`:

```typescript
themeConfig: {
  navbar: {
    items: [
      // ... other items
      {
        type: 'custom-personalize',
        position: 'right',
      },
    ],
  },
}
```

## Real-World Example Output

### Input (Original Content):

```markdown
# Week 1: ROS 2 Installation

Install ROS 2 Humble on Ubuntu 22.04.

## Installation

```bash
sudo apt install ros-humble-desktop
```

## Verification

```bash
source /opt/ros/humble/setup.bash
ros2 run demo_nodes_cpp talker
```
```

### Output (Personalized for Beginner with No GPU):

```markdown
# Week 1: ROS 2 Installation

Install ROS 2 Humble on Ubuntu 22.04.

### For Beginners: What is ROS 2?

ROS 2 (Robot Operating System 2) is a framework for robot software development. Think of it as a collection of tools and libraries that help robots communicate and function.

**Key concepts:**
- **Nodes**: Individual programs that do one thing
- **Topics**: Channels for nodes to communicate
- **Messages**: Data sent between nodes

### Cloud Alternative (No GPU Required)

Don't have a powerful computer? Use Google Colab!

1. Open this Colab notebook: [ROS 2 Cloud Setup](link)
2. Click "Runtime" → "Change runtime type"
3. Select "Python 3" (GPU not needed for this week)
4. Follow the installation steps below

The rest of this tutorial works identically in Colab.

## Installation

### For Beginners: Understanding the Command

```bash
sudo apt install ros-humble-desktop
```

Breaking down this command:
- `sudo`: Run with administrator privileges
- `apt`: Ubuntu's package manager
- `install`: Tell apt to install something
- `ros-humble-desktop`: The package name (ROS 2 Humble with desktop tools)

### Platform-Specific Notes

**Windows Users**: ROS 2 on Windows is experimental. We recommend:
1. Install WSL2 (Windows Subsystem for Linux)
2. Install Ubuntu 22.04 in WSL2
3. Follow the Linux installation steps

**Mac Users**: ROS 2 on macOS requires building from source. Consider:
1. Using a virtual machine with Ubuntu
2. Using Docker with Ubuntu image
3. Using cloud development (Colab/Gitpod)

## Verification

### For Beginners: What This Does

```bash
source /opt/ros/humble/setup.bash
ros2 run demo_nodes_cpp talker
```

This command:
1. `source /opt/ros/humble/setup.bash` - Loads ROS 2 into your terminal
2. `ros2 run demo_nodes_cpp talker` - Runs a test program that prints messages

If you see messages appearing, congratulations! ROS 2 is working.

### Troubleshooting

**"Command not found"** → ROS 2 not installed properly. Try reinstalling.
**"Permission denied"** → Run with `sudo` or fix permissions.
**Nothing happens** → Check if the terminal is in the right directory.
```

## Styling the Button

Add custom styles in your CSS:

```css
/* frontend/src/css/custom.css */

.personalize-button {
  background: linear-gradient(135deg, #6DDAF1 0%, #4ECDC4 100%);
  color: #0B202B;
  border: none;
  border-radius: 8px;
  padding: 0.6rem 1.2rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(109, 218, 241, 0.3);
}

.personalize-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(109, 218, 241, 0.5);
}

.personalize-button:active {
  transform: translateY(0);
}

.personalize-button.success {
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
}
```

## Complete Working Example

Here's a complete page with personalization:

```tsx
// frontend/docs/module1/week1.mdx
---
sidebar_position: 1
---

import PersonalizedContent from '@site/src/components/PersonalizedContent';

<PersonalizedContent>

# Week 1: ROS 2 Humble Installation

Welcome to Week 1! This week, you'll install ROS 2 Humble on your system.

## Learning Objectives

By the end of this week, you will:
- Understand what ROS 2 is and why it's used
- Install ROS 2 Humble on Ubuntu 22.04
- Run your first ROS 2 nodes
- Understand basic ROS 2 concepts

## Prerequisites

Before starting, ensure you have:
- Ubuntu 22.04 LTS (or WSL2 with Ubuntu)
- 4GB RAM minimum (8GB recommended)
- Internet connection
- Basic command-line knowledge

## Step 1: System Update

First, update your system packages:

```bash
sudo apt update
sudo apt upgrade -y
```

## Step 2: Add ROS 2 Repository

Add the ROS 2 apt repository:

```bash
sudo apt install software-properties-common
sudo add-apt-repository universe
sudo apt update && sudo apt install curl -y
```

Download the ROS 2 GPG key:

```bash
sudo curl -sSL https://raw.githubusercontent.com/ros/rosdistro/master/ros.key -o /usr/share/keyrings/ros-archive-keyring.gpg
```

Add the repository to your sources list:

```bash
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/ros-archive-keyring.gpg] http://packages.ros.org/ros2/ubuntu $(. /etc/os-release && echo $UBUNTU_CODENAME) main" | sudo tee /etc/apt/sources.list.d/ros2.list > /dev/null
```

## Step 3: Install ROS 2 Humble

Install ROS 2 Desktop (includes ROS, RViz, demos, tutorials):

```bash
sudo apt update
sudo apt install ros-humble-desktop -y
```

## Step 4: Environment Setup

Source the setup script:

```bash
source /opt/ros/humble/setup.bash
```

To automatically source this in every terminal:

```bash
echo "source /opt/ros/humble/setup.bash" >> ~/.bashrc
source ~/.bashrc
```

## Step 5: Verification

Test your installation:

```bash
ros2 run demo_nodes_cpp talker
```

You should see messages being published. Press Ctrl+C to stop.

In another terminal, run:

```bash
ros2 run demo_nodes_cpp listener
```

You should see the messages being received!

## Troubleshooting

### Command not found
If `ros2` command is not found, ensure you sourced the setup file.

### Permission errors
Run with `sudo` or fix permissions with:
```bash
sudo chown -R $USER /opt/ros/humble
```

## Next Steps

In Week 2, we'll explore ROS 2 topics, nodes, and create our first custom node!

</PersonalizedContent>

## Additional Resources

- [ROS 2 Official Documentation](https://docs.ros.org/en/humble/)
- [ROS 2 Tutorials](https://docs.ros.org/en/humble/Tutorials.html)
- [ROS Discourse Forum](https://discourse.ros.org/)
```

## Testing Your Integration

1. Start the backend:
```bash
cd backend
uvicorn src.main:app --reload
```

2. Start the frontend:
```bash
cd frontend
npm start
```

3. Create a test user with profile:
   - Software: [] (beginner)
   - Hardware: [] (no hardware)

4. Navigate to the page and click "Personalize for Me"

5. Verify the content includes:
   - Beginner explanations
   - Cloud alternatives
   - Platform-specific notes
   - Troubleshooting tips

## Summary

The personalization engine is flexible and can be integrated in multiple ways:

1. **Easiest**: Wrap content with `<PersonalizedContent>`
2. **Custom**: Use `PersonalizeButton` + `PersonalizationModal` manually
3. **Global**: Override Docusaurus theme
4. **Navbar**: Add to navbar items

Choose the approach that best fits your needs!
