import React, { useRef } from 'react';
import { useDraggable } from '@dnd-kit/core';

const Tool = ({
  tool,
  isSelected,
  isConnecting,
  executionResult,
  onSelect,
  onConfigure,
  onStartConnection,
  onCompleteConnection,
  onDelete,
  connectingFrom
}) => {
  const toolRef = useRef(null);
  
  // HOOKS MUST BE CALLED FIRST - before any conditional logic
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: tool?.id || 'invalid-tool', // Provide fallback ID
  });

  // NULL GUARDS - moved AFTER hooks
  if (!tool || !tool.id || !tool.type) {
    console.warn('Invalid tool passed to Tool component:', tool);
    return null;
  }

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: isDragging ? 1000 : (isSelected ? 100 : 1),
  } : {
    zIndex: isSelected ? 100 : 1,
  };

  const getToolIcon = (type) => {
    switch (type) {
      case 'calculator': return '🧮';
      case 'inputs': return '📥';
      case 'matrix': return '📊';
      case 'if-else': return '🔀';
      case 'time': return '⏰';
      default: return '🔧';
    }
  };

  const getToolColor = (type) => {
    switch (type) {
      case 'calculator': return '#ec4899';
      case 'inputs': return '#8b5cf6';
      case 'matrix': return '#10b981';
      case 'if-else': return '#f59e0b';
      case 'time': return '#3b82f6';
      default: return '#6b7280';
    }
  };

  const handleClick = (e) => {
    if (e.target.closest('.tool-button') || e.target.closest('.port')) return;
    e.stopPropagation();
    if (onSelect) onSelect(tool);
  };

  const handleDoubleClick = (e) => {
    if (e.target.closest('.tool-button') || e.target.closest('.port')) return;
    e.stopPropagation();
    if (onConfigure) onConfigure(tool);
  };

  const handleDelete = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onDelete) onDelete(tool.id);
  };

  const handleOutputClick = (outputId, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isConnecting || !onStartConnection) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const position = {
      x: rect.right,
      y: rect.top + rect.height / 2
    };
    
    onStartConnection(tool.id, outputId, position);
  };

  const handleInputClick = (inputId, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (connectingFrom && connectingFrom.toolId !== tool.id && onCompleteConnection) {
      onCompleteConnection(tool.id, inputId);
    }
  };

  // Safe property handling with defaults
  const position = tool.position || { x: 0, y: 0 };
  const inputs = tool.inputs || [];
  const outputs = tool.outputs || [];
  const config = tool.config || {};

  return (
    <div
      ref={(node) => {
        toolRef.current = node;
        setNodeRef(node);
      }}
      style={{
        ...style,
        left: position.x,
        top: position.y,
        borderColor: getToolColor(tool.type),
        opacity: isDragging ? 0.8 : 1,
        position: 'absolute',
      }}
      className={`canvas-tool ${isSelected ? 'selected' : ''} ${isDragging ? 'dragging' : ''} ${executionResult ? 'has-results' : ''}`}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
    >
      {/* Tool Header */}
      <div 
        className="tool-header drag-handle" 
        style={{ backgroundColor: getToolColor(tool.type) }}
        {...listeners}
        {...attributes}
      >
        <span className="tool-icon">{getToolIcon(tool.type)}</span>
        <span className="tool-title">
          {tool.type.charAt(0).toUpperCase() + tool.type.slice(1)}
        </span>
        
        <div className="tool-buttons">
          <button 
            className="tool-button tool-configure" 
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (onConfigure) onConfigure(tool); }}
            title="Configure tool"
            onMouseDown={(e) => e.stopPropagation()}
          >
            ⚙️
          </button>
          <button 
            className="tool-button tool-delete" 
            onClick={handleDelete} 
            title="Delete tool"
            onMouseDown={(e) => e.stopPropagation()}
          >
            ×
          </button>
        </div>
      </div>

      {/* Input Ports */}
      {inputs.map((input, index) => {
        if (!input || !input.id) return null;
        
        return (
          <div
            key={input.id}
            className={`port input-port ${connectingFrom && connectingFrom.toolId !== tool.id ? 'connectable' : ''}`}
            style={{
              left: -10,
              top: 70 + (index * 30)
            }}
            onClick={(e) => handleInputClick(input.id, e)}
            title={input.label || input.id}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="port-dot"></div>
            <div className="port-label">{input.label || input.id}</div>
          </div>
        );
      })}

      {/* Tool Body */}
      <div className="tool-body drag-handle" {...listeners} {...attributes}>
        <div className="tool-preview">
          {/* Tool-specific previews with null guards */}
          {tool.type === 'inputs' && (
  <div className="inputs-preview">
    <div className="preview-title">Variables:</div>
    {config.variables && config.variables.slice(0, 3).map((variable, i) => {
      if (!variable) return null;
      
      // Debug: log the variable to see what's happening
      console.log('Variable preview:', variable.name, variable.value, typeof variable.value);
      
      let displayValue = '';
      try {
        if (variable.value === null || variable.value === undefined) {
          displayValue = '';
        } else if (typeof variable.value === 'object') {
          displayValue = JSON.stringify(variable.value);
        } else {
          displayValue = String(variable.value);
        }
      } catch (error) {
        console.error('Error displaying variable:', variable.name, error);
        displayValue = '[Error]';
      }
      
      return (
        <div key={`var-${variable.id || i}`} className="variable-preview">
          <span>{variable.name}: </span>
          <span>{displayValue}</span>
        </div>
      );
    })}
    {config.variables && config.variables.length > 3 && (
      <div className="more-items">+{config.variables.length - 3} more</div>
    )}
  </div>
)}

          {tool.type === 'matrix' && (
            <div className="matrix-preview">
              <div className="preview-title">Matrix:</div>
              <div className="criteria-count">{config.criteria ? config.criteria.length : 0} criteria</div>
              <div className="mappings-count">
                {config.mappedInputs ? Object.keys(config.mappedInputs).length : 0} mapped inputs
              </div>
            </div>
          )}

          {tool.type === 'if-else' && (
  <div className="if-else-preview">
    <div className="preview-title">Conditions:</div>
    <div className="condition-groups-count">
      {config.conditionGroups ? config.conditionGroups.length : 0} group(s)
    </div>
    <div className="variables-count">
      {(() => {
        if (!config.conditionGroups) return '0 variables';
        const allVars = new Set();
        config.conditionGroups.forEach(group => {
          const mods = group.variableModifications || {};
          [...(mods.trueActions || []), ...(mods.falseActions || [])].forEach(action => {
            if (action.variableName) allVars.add(action.variableName);
          });
        });
        return `${allVars.size} variable(s)`;
      })()}
    </div>
  </div>
)}

          {tool.type === 'time' && (
            <div className="time-preview">
              <div className="preview-title">Time-based:</div>
              <div className="base-value">Base: {config.mappedInputs?.baseValue || 'manual'}</div>
              <div className="periods-count">{config.periods ? config.periods.length : 0} periods</div>
            </div>
          )}

         

          {/* Tool Status */}
          <div className="tool-status">
            <span className={`status-badge ${config.hasExecuted ? 'executed' : 'pending'}`}>
              {config.hasExecuted ? '✅ Executed' : '⏳ Configure'}
            </span>
          </div>
        </div>
      </div>

      {/* Output Ports */}
      {outputs.map((output, index) => {
        if (!output || !output.id) return null;
        
        return (
          <div
            key={output.id}
            className={`port output-port ${connectingFrom?.outputId === output.id ? 'active' : ''} ${executionResult && executionResult[output.id] !== undefined ? 'has-data' : ''}`}
            style={{
              right: -10,
              top: 70 + (index * 30)
            }}
            onClick={(e) => handleOutputClick(output.id, e)}
            title={output.label || output.id}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="port-label">{output.label || output.id}</div>
            <div className="port-dot"></div>
          </div>
        );
      })}
    </div>
  );
};

export default Tool;
