import React from 'react';

const PlanMetadata = ({ toolCount, connectionCount }) => {
  return (
    <div className="plan-metadata">
      <div className="metadata-header">
        <h3>📊 Plan Statistics</h3>
      </div>
      
      <div className="metadata-info">
        <div className="info-item">
          <span className="info-label">Tools:</span>
          <span className="info-value">{toolCount}</span>
        </div>
        <div className="info-item">
          <span className="info-label">Connections:</span>
          <span className="info-value">{connectionCount}</span>
        </div>
        <div className="info-item">
          <span className="info-label">Status:</span>
          <span className="info-value">Draft</span>
        </div>
        <div className="info-item">
          <span className="info-label">Last Modified:</span>
          <span className="info-value">{new Date().toLocaleDateString()}</span>
        </div>
      </div>

      <div className="metadata-tips">
        <h4>💡 Tips</h4>
        <ul>
          <li>Connect tools to create data flow</li>
          <li>Double-click tools to configure them</li>
          <li>Save your configuration to execute tools</li>
          <li>Use the Save Plan button when ready</li>
        </ul>
      </div>
    </div>
  );
};

export default PlanMetadata;
