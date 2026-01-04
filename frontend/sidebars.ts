import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.
 */
const sidebars: SidebarsConfig = {
  courseSidebar: [
    'intro',
    {
      type: 'category',
      label: 'Module 1: ROS 2 Fundamentals',
      collapsed: false,
      items: [
        'module1/overview',
        'module1/week1',
        'module1/week2',
        'module1/week3',
      ],
    },
    {
      type: 'category',
      label: 'Module 2: Simulation (Gazebo & Unity)',
      collapsed: false,
      items: [
        'module2/overview',
        'module2/week4',
        'module2/week5',
        'module2/week6',
      ],
    },
    {
      type: 'category',
      label: 'Module 3: NVIDIA Isaac',
      collapsed: false,
      items: [
        'module3/overview',
        'module3/week7',
        'module3/week8',
        'module3/week9',
      ],
    },
    {
      type: 'category',
      label: 'Module 4: Vision-Language-Action',
      collapsed: false,
      items: [
        'module4/overview',
        'module4/week10',
        'module4/week11',
        'module4/week12',
      ],
    },
    {
      type: 'category',
      label: 'Course Resources',
      collapsed: false,
      items: [
        'assessments',
        'hardware',
        'capstone',
      ],
    },
  ],
};

export default sidebars;
