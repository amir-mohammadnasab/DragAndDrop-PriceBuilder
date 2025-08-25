import React from 'react';

const Connection = ({ connection, getToolPosition, onDelete, hasData }) => {
  // NULL GUARDS - prevent crashes from missing tools
  if (!connection || !connection.from || !connection.to || !getToolPosition) {
    return null;
  }

  const fromPos = getToolPosition(connection.from.toolId);
  const toPos = getToolPosition(connection.to.toolId);

  // If either tool position is missing, don't render the connection
  if (!fromPos || !toPos) {
    console.warn('Missing tool position for connection:', connection.id);
    return null;
  }

  const fromX = fromPos.x + 200;
  const fromY = fromPos.y + 85;
  const toX = toPos.x;
  const toY = toPos.y + 85;

  const controlOffset = Math.abs(toX - fromX) * 0.3;
  const pathData = `M ${fromX} ${fromY} C ${fromX + controlOffset} ${fromY} ${toX - controlOffset} ${toY} ${toX} ${toY}`;

  const handleDelete = (e) => {
    e.stopPropagation();
    if (onDelete && window.confirm('Delete this connection?')) {
      onDelete(connection.id);
    }
  };

  return (
    <g className={`connection ${hasData ? 'has-data' : ''}`}>
      {/* Invisible clickable area for deletion */}
      <path
        d={pathData}
        stroke="transparent"
        strokeWidth="12"
        fill="none"
        onClick={handleDelete}
        style={{ cursor: 'pointer' }}
        className="connection-hitbox"
      />
      
      {/* Visible connection path */}
      <path
        d={pathData}
        stroke={hasData ? "#10b981" : "#6366f1"}
        strokeWidth={hasData ? "3" : "2"}
        fill="none"
        markerEnd={hasData ? "url(#arrowhead-active)" : "url(#arrowhead)"}
        className="connection-path"
      />
      
      {/* Connection status label */}
      <text
        x={(fromX + toX) / 2}
        y={(fromY + toY) / 2 - 10}
        textAnchor="middle"
        fontSize="11"
        fill={hasData ? "#059669" : "#6b7280"}
        className="connection-label"
      >
        {hasData ? 'data' : 'waiting'}
      </text>
    </g>
  );
};

export default Connection;
