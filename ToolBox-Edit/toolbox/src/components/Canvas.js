import React, { forwardRef } from 'react';
import { useDroppable } from '@dnd-kit/core';
import Tool from './Tool';
import Connection from './Connection';

const Canvas = forwardRef(({
  tools,
  connections,
  selectedTool,
  connectingState,
  dropPreview,
  toolOutputs,
  onToolSelect,
  onToolConfigure,
  onDeleteTool,
  onDeleteConnection,
  onStartConnection,
  onCompleteConnection,
  onCancelConnection
}, ref) => {
  const { isOver, setNodeRef } = useDroppable({ id: 'canvas' });

  // FIXED getToolPosition with null guards
  const getToolPosition = (toolId) => {
    if (!toolId || !tools) return null;
    
    const tool = tools.find(t => t && t.id === toolId);
    return tool && tool.position ? tool.position : null;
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

  return (
    <div
      ref={(node) => {
        if (ref) ref.current = node;
        setNodeRef(node);
      }}
      className={`canvas ${isOver ? 'drag-over' : ''} ${connectingState ? 'connecting' : ''}`}
      onClick={onCancelConnection}
    >
      <div className="canvas-background">
        <svg className="canvas-grid" width="100%" height="100%">
          <defs>
            <pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse">
              <path d="M 25 0 L 0 0 0 25" fill="none" stroke="#e5e7eb" strokeWidth="1"/>
            </pattern>
            <marker
              id="arrowhead"
              markerWidth="12"
              markerHeight="8"
              refX="11"
              refY="4"
              orient="auto"
            >
              <polygon points="0 0, 12 4, 0 8" fill="#6366f1" />
            </marker>
            <marker
              id="arrowhead-active"
              markerWidth="12"
              markerHeight="8"
              refX="11"
              refY="4"
              orient="auto"
            >
              <polygon points="0 0, 12 4, 0 8" fill="#10b981" />
            </marker>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Connections layer with null guards */}
      <svg className="connections-layer" width="100%" height="100%">
        {connections && connections.map(connection => {
          if (!connection || !connection.id || !connection.from || !connection.to) {
            return null;
          }
          
          const hasData = toolOutputs && 
                         toolOutputs[connection.from.toolId] && 
                         toolOutputs[connection.from.toolId][connection.from.outputId] !== undefined;
          
          return (
            <Connection
              key={connection.id}
              connection={connection}
              getToolPosition={getToolPosition}
              onDelete={onDeleteConnection}
              hasData={hasData}
            />
          );
        })}
        
        {/* Active connection line */}
        {connectingState && connectingState.startPosition && (
          <line
            x1={connectingState.startPosition.x}
            y1={connectingState.startPosition.y}
            x2={connectingState.mousePosition?.x || connectingState.startPosition.x}
            y2={connectingState.mousePosition?.y || connectingState.startPosition.y}
            stroke="#6366f1"
            strokeWidth="2"
            strokeDasharray="5,5"
            className="active-connection"
          />
        )}
      </svg>

      {/* Drop Preview */}
      {dropPreview && dropPreview.type && dropPreview.position && (
        <div
          className="drop-preview"
          style={{
            position: 'absolute',
            left: dropPreview.position.x,
            top: dropPreview.position.y,
            width: 200,
            height: 150,
            borderColor: getToolColor(dropPreview.type),
            zIndex: 9998,
          }}
        >
          <div 
            className="tool-header" 
            style={{ backgroundColor: getToolColor(dropPreview.type) }}
          >
            <span className="tool-icon">{getToolIcon(dropPreview.type)}</span>
            <span className="tool-title">
              {dropPreview.type.charAt(0).toUpperCase() + dropPreview.type.slice(1)}
            </span>
          </div>
          <div className="tool-body">
            <div className="preview-text">Drop here to place tool</div>
          </div>
        </div>
      )}

      {/* Tools layer with null guards */}
      <div className="tools-layer">
        {tools && tools.map(tool => {
          if (!tool || !tool.id) return null;
          
          return (
            <Tool
              key={tool.id}
              tool={tool}
              isSelected={selectedTool && selectedTool.id === tool.id}
              isConnecting={!!connectingState}
              executionResult={toolOutputs && toolOutputs[tool.id]}
              onSelect={onToolSelect}
              onConfigure={onToolConfigure}
              onStartConnection={onStartConnection}
              onCompleteConnection={onCompleteConnection}
              onDelete={onDeleteTool}
              connectingFrom={connectingState && connectingState.from}
            />
          );
        })}
      </div>

      {/* Canvas placeholder */}
      {(!tools || tools.length === 0) && !dropPreview && (
        <div className="canvas-placeholder">
          <div className="placeholder-content">
            <div className="placeholder-icon">🎯</div>
            <h3>Start Building Your Pricing Plan</h3>
            <p>Drag tools from the toolbox to create your pricing logic</p>
            <div className="enhanced-instructions">
              <div className="instruction-step">
                <span className="step-number">1</span>
                <span>Add an <strong>Inputs</strong> tool to define variables</span>
              </div>
              <div className="instruction-step">
                <span className="step-number">2</span>
                <span>Connect it to other tools (Matrix, If-Else, Time)</span>
              </div>
              <div className="instruction-step">
                <span className="step-number">3</span>
                <span>Configure and see your variables flow through!</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default Canvas;
