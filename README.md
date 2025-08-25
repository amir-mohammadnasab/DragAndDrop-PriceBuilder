🎯 Overview

The Drag & Drop Pricing Plan Builder is a revolutionary tool that transforms complex pricing strategy development into a visual, intuitive process. Instead of wrestling with spreadsheets or hard-coded pricing logic, users can design dynamic pricing workflows by simply dragging, dropping, and connecting modular components.

✨ Key Features

🎨 Visual Workflow Designer

Intuitive Drag & Drop Interface: Build pricing strategies visually by dragging tools from the toolbox onto a canvas
Real-time Data Flow: Watch as data flows through your pricing pipeline with visual indicators
Smart Connections: Connect tools with visual pipes that show data movement and transformation

🧰 Powerful Pricing Tools

📥 Inputs Tool

Define variables and initial values
Support for multiple data types (number, text, boolean)
Individual or bundled output formats

🧮 Calculator Tool

Build custom mathematical formulas
Map variables from other tools
Support for complex expressions with multiple variables (A, B, C, D)
Real-time calculation preview

📊 Matrix Tool

Create multi-dimensional pricing matrices
Dynamic pivot table generation
Drag-and-drop dimension configuration
Excel-like cell editing with double-click functionality

🔀 If-Else Logic Tool

Multi-condition support with AND/OR operators
Independent condition groups for complex logic
Variable creation and modification
Sequential execution with cumulative effects

⏰ Time-Based Pricing Tool

Seasonal pricing adjustments
Time period multipliers
Date-based dynamic pricing

💾 Data Management

Save & Load Plans: Persist your pricing strategies to local storage
Plan Categories: Organize plans by type (Basic, Dynamic, Subscription, etc.)
Search & Filter: Quickly find saved plans
Duplicate Plans: Clone existing strategies as templates

🔄 Live Data Flow

Automatic Propagation: Changes cascade through connected tools instantly
Visual Feedback: Green connections show active data flow
Execution Status: Tools display their execution state clearly

🚀 Getting Started

Prerequisites

Node.js (v14 or higher)
npm or yarn package manager


🎮 How to Use

Creating Your First Pricing Plan

Add Input Variables

Drag an "Inputs" tool from the toolbox to the canvas
Double-click to configure variables (e.g., weight, distance, quantity)
Set initial values and data types


Connect Processing Tools

Add Calculator, Matrix, or If-Else tools as needed
Click output ports and drag to input ports to create connections
Data will flow automatically through the connections


Configure Logic

Double-click any tool to open its configuration
For Calculator: Build formulas using connected variables
For Matrix: Create dimension mappings and fill the matrix
For If-Else: Define conditions and actions


Save Your Plan

Click "Save Plan" when your workflow is complete
Name your plan and assign a category
Access saved plans from the "View Plans" section


🏗️ Technical Architecture

Core Technologies

React 18: Component-based UI framework
@dnd-kit: Modern drag and drop library for React
Local Storage: Client-side data persistence


🗺️ Roadmap

This is currently a prototype with exciting features planned:
Near Term

 Tiered Pricing Tool: Step-based pricing structures
 Percentage Calculator: Markup/markdown calculations
 Aggregator Tool: Sum, average, min/max operations
 API Integration: Import/export pricing data

Future Vision

 Cloud Storage: Save plans to the cloud
 Team Collaboration: Share and collaborate on pricing strategies
 Templates Library: Pre-built industry-specific templates
 A/B Testing: Compare different pricing strategies
 Analytics Dashboard: Track pricing performance
 Machine Learning: AI-powered pricing recommendations

🤝 Contributing

We welcome contributions! Whether it's bug fixes, new features, or documentation improvements.

Fork the repository
Create your feature branch (git checkout -b feature/AmazingFeature)
Commit your changes (git commit -m 'Add some AmazingFeature')
Push to the branch (git push origin feature/AmazingFeature)
Open a Pull Request

📝 Use Cases

E-commerce: Dynamic pricing based on inventory, demand, and competition
SaaS: Tiered subscription models with usage-based components
Logistics: Distance and weight-based shipping calculations
Consulting: Time and complexity-based project pricing
Hospitality: Seasonal and occupancy-based rate management

🐛 Known Issues

Browser storage limitations for very large plans
Canvas scrolling on mobile devices needs improvement
Some complex circular dependencies in data flow aren't detected


🙏 Acknowledgments

Built with React and modern web technologies
Inspired by visual programming tools like Node-RED and Scratch
Drag and drop powered by @dnd-kit

📧 Contact

For questions, suggestions, or collaboration opportunities, please open an issue on GitHub.

Note: This is a prototype demonstrating the core concept. Production deployment would require additional features like authentication, database integration, and enhanced error handling.
