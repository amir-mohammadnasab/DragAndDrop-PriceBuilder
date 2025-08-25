import React from 'react';
import { useDraggable } from '@dnd-kit/core';

const ToolboxItem = ({ type, icon, label, description }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `toolbox-${type}`,
    data: { toolType: type }
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    opacity: isDragging ? 0.5 : 1,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`toolbox-item ${isDragging ? 'dragging' : ''}`}
    >
      <div className="tool-icon">{icon}</div>
      <div className="tool-info">
        <div className="tool-label">{label}</div>
        <div className="tool-description">{description}</div>
      </div>
    </div>
  );
};

const Toolbox = () => {
  const tools = [
    {
      type: 'inputs',
      icon: '📥',
      label: 'Inputs',
      description: 'Define variables and data inputs'
    },
    {
      type: 'matrix',
      icon: '📊',
      label: 'Matrix',
      description: 'Multi-criteria scoring matrix'
    },
    {
      type: 'if-else',
      icon: '🔀',
      label: 'If-Else',
      description: 'Conditional logic and branching'
    },
    {
      type: 'time',
      icon: '⏰',
      label: 'Time',
      description: 'Time-based pricing adjustments'
    },
    {
  type: 'calculator',
  icon: '🧮',
  label: 'Calculator',
  description: 'Perform mathematical calculations'
    }
  ];

  return (
    <div className="toolbox">
      <div className="toolbox-header">
        <h3>🧰 Toolbox</h3>
        <p>Drag tools to the canvas</p>
      </div>
      <div className="toolbox-items">
        {tools.map(tool => (
          <ToolboxItem
            key={tool.type}
            type={tool.type}
            icon={tool.icon}
            label={tool.label}
            description={tool.description}
          />
        ))}
      </div>
    </div>
  );
};

export default Toolbox;
