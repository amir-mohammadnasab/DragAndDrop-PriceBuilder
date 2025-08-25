import React, { useState, useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  useDraggable,
  useDroppable
} from '@dnd-kit/core';

// Draggable Input Value Component
const DraggableInputValue = ({ inputValue }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `input-${inputValue.id}`,
    data: { inputValue }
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
      className={`draggable-input-value ${isDragging ? 'dragging' : ''}`}
    >
      <div className="input-value-icon">
        {inputValue.type === 'number' && '🔢'}
        {inputValue.type === 'text' && '📝'}
        {inputValue.type === 'boolean' && '☑️'}
      </div>
      <div className="input-value-info">
        <div className="input-value-name">{inputValue.name}</div>
        <div className="input-value-details">
          <span className="input-value-type">{inputValue.type}</span>
          <span className="input-value-data">{inputValue.value}</span>
        </div>
      </div>
    </div>
  );
};

// Droppable Zone Component
const DropZone = ({ id, children, className, isOver }) => {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`drop-zone ${className} ${isOver ? 'drag-over' : ''}`}
    >
      {children}
    </div>
  );
};

// Editable Cell Component for Matrix Table
const EditableCell = ({ value, onChange, rowKey, colKey, cellType = 'number' }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(value || '');

  useEffect(() => {
    setTempValue(value || '');
  }, [value]);

  const handleDoubleClick = () => {
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    onChange(rowKey, colKey, tempValue);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      setIsEditing(false);
      onChange(rowKey, colKey, tempValue);
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setTempValue(value || '');
    }
  };

  const getInputType = () => {
    if (cellType === 'number') return 'number';
    if (cellType === 'date') return 'date';
    return 'text';
  };

  return (
    <div 
      className={`editable-cell ${isEditing ? 'editing' : ''} ${value ? 'has-value' : 'empty'}`}
      onDoubleClick={handleDoubleClick}
      title="Double-click to edit"
    >
      {isEditing ? (
        <input
          type={getInputType()}
          value={tempValue}
          onChange={(e) => setTempValue(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="cell-input"
          autoFocus
        />
      ) : (
        <span className="cell-value">
          {value || <span className="placeholder-text">Enter value</span>}
        </span>
      )}
    </div>
  );
};

const ToolConfigModal = ({ tool, isOpen, onClose, onSave, getAvailableInputValues }) => {
  const [config, setConfig] = useState({});
  const [availableInputs, setAvailableInputs] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [matrixData, setMatrixData] = useState({}); // Store cell values

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 }
    })
  );

  useEffect(() => {
    if (tool) {
      setConfig({ ...tool.config });
      setMatrixData(tool.config.matrixData || {});
      if (getAvailableInputValues) {
        setAvailableInputs(getAvailableInputValues(tool.id));
      }
    }
  }, [tool, getAvailableInputValues]);

  if (!isOpen || !tool) return null;

  const handleSave = () => {
  const updatedConfig = {
    ...config,
    matrixData: matrixData
  };
  // Just save the config, don't execute yet
  // The parent component should handle execution after ensuring connections are ready
  onSave(tool.id, updatedConfig, true); // Added third parameter to indicate manual save
};

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const inputValue = active.data.current?.inputValue;
    if (!inputValue) return;

    const dropZoneId = over.id;
    
    // Handle different tool types
    if (tool.type === 'matrix') {
      handleMatrixDragEnd(dropZoneId, inputValue);
    } else if (tool.type === 'if-else') {
      handleIfElseDragEnd(dropZoneId, inputValue);
    } else if (tool.type === 'time') {
      handleTimeDragEnd(dropZoneId, inputValue);
    }
  };

  const handleMatrixDragEnd = (dropZoneId, inputValue) => {
    if (dropZoneId === 'matrix-rows' || dropZoneId === 'matrix-columns') {
      const newConfig = { ...config };
      
      if (dropZoneId === 'matrix-rows') {
        const currentRows = newConfig.matrixRows || [];
        if (!currentRows.find(row => row.name === inputValue.name)) {
          newConfig.matrixRows = [...currentRows, {
            id: inputValue.id,
            name: inputValue.name,
            label: inputValue.label,
            values: ['Value 1', 'Value 2'] // Start with manual values
          }];
        }
      } else if (dropZoneId === 'matrix-columns') {
        const currentColumns = newConfig.matrixColumns || [];
        if (!currentColumns.find(col => col.name === inputValue.name)) {
          newConfig.matrixColumns = [...currentColumns, {
            id: inputValue.id,
            name: inputValue.name,
            label: inputValue.label,
            values: ['Category A', 'Category B'] // Start with manual values
          }];
        }
      }
      
      setConfig(newConfig);
      setMatrixData({}); // Clear matrix data when structure changes
    }
  };

  const handleIfElseDragEnd = (dropZoneId, inputValue) => {
  const newMappedInputs = { ...config.mappedInputs };
  newMappedInputs[dropZoneId] = inputValue.name;
  
  console.log('Mapping input:', dropZoneId, '→', inputValue.name);
  
  setConfig({
    ...config,
    mappedInputs: newMappedInputs
  });
};

  const handleTimeDragEnd = (dropZoneId, inputValue) => {
    const newMappedInputs = { ...config.mappedInputs };
    newMappedInputs[dropZoneId] = inputValue.name;
    
    setConfig({
      ...config,
      mappedInputs: newMappedInputs
    });
  };

  const clearMapping = (mappingKey) => {
    const newMappedInputs = { ...config.mappedInputs };
    delete newMappedInputs[mappingKey];
    setConfig({
      ...config,
      mappedInputs: newMappedInputs
    });
  };

  const removeFromMatrix = (type, index) => {
    const newConfig = { ...config };
    if (type === 'row') {
      newConfig.matrixRows = (newConfig.matrixRows || []).filter((_, i) => i !== index);
    } else {
      newConfig.matrixColumns = (newConfig.matrixColumns || []).filter((_, i) => i !== index);
    }
    setConfig(newConfig);
    setMatrixData({}); // Clear data when structure changes
  };

  const updateMatrixDimensionValues = (type, dimensionIndex, values) => {
    const newConfig = { ...config };
    if (type === 'row') {
      newConfig.matrixRows[dimensionIndex].values = values;
    } else {
      newConfig.matrixColumns[dimensionIndex].values = values;
    }
    setConfig(newConfig);
    setMatrixData({}); // Clear data when values change
  };

  const addValueToDimension = (type, dimensionIndex) => {
    const newConfig = { ...config };
    const dimension = type === 'row' ? newConfig.matrixRows[dimensionIndex] : newConfig.matrixColumns[dimensionIndex];
    const newValue = `${type === 'row' ? 'Row' : 'Column'} ${(dimension.values?.length || 0) + 1}`;
    
    if (type === 'row') {
      newConfig.matrixRows[dimensionIndex].values = [...(dimension.values || []), newValue];
    } else {
      newConfig.matrixColumns[dimensionIndex].values = [...(dimension.values || []), newValue];
    }
    
    setConfig(newConfig);
  };

  const removeValueFromDimension = (type, dimensionIndex, valueIndex) => {
    const newConfig = { ...config };
    const dimension = type === 'row' ? newConfig.matrixRows[dimensionIndex] : newConfig.matrixColumns[dimensionIndex];
    const newValues = dimension.values.filter((_, i) => i !== valueIndex);
    
    if (type === 'row') {
      newConfig.matrixRows[dimensionIndex].values = newValues;
    } else {
      newConfig.matrixColumns[dimensionIndex].values = newValues;
    }
    
    setConfig(newConfig);
    setMatrixData({}); // Clear data when values change
  };

  const handleCellValueChange = (rowKey, colKey, value) => {
    setMatrixData(prev => ({
      ...prev,
      [`${rowKey}|${colKey}`]: value
    }));
  };

  const exportMatrixData = () => {
    const exportData = [];
    const rows = config.matrixRows || [];
    const columns = config.matrixColumns || [];
    
    rows.forEach(row => {
      row.values?.forEach(rowValue => {
        columns.forEach(col => {
          col.values?.forEach(colValue => {
            const cellKey = `${rowValue}|${colValue}`;
            const cellValue = matrixData[cellKey];
            
            if (cellValue) {
              exportData.push({
                [row.name]: rowValue,
                [col.name]: colValue,
                Value: cellValue
              });
            }
          });
        });
      });
    });

    console.log('Matrix Export Data:', exportData);
    alert(`Exported ${exportData.length} non-empty cells to console`);
  };

  const clearMatrixData = () => {
    if (window.confirm('Clear all cell values?')) {
      setMatrixData({});
    }
  };

  // Add this to your ToolConfigModal.js file

const renderCalculatorConfig = () => (
  <DndContext
    sensors={sensors}
    collisionDetection={closestCenter}
    onDragStart={handleDragStart}
    onDragEnd={handleCalculatorDragEnd}
  >
    <div className="config-section">
      <h4>Calculator Widget Configuration</h4>
      <p>Drag variables into the calculator and build expressions</p>
      
      {renderAvailableInputs()}
      
      {/* Calculator Variables Section */}
      <div className="calculator-variables-section">
        <h6>🧮 Calculator Variables</h6>
        <div className="calculator-grid">
          
          {/* Variable Slots */}
          <div className="variable-slots">
            {['A', 'B', 'C', 'D'].map(slot => (
              <div key={slot} className="variable-slot">
                <label className="slot-label">Variable {slot}</label>
                <DropZone 
                  id={`calc-var-${slot}`} 
                  className="calculator-drop-zone"
                >
                  {config.variables?.[slot] ? (
                    <div className="dropped-variable">
                      <span className="var-symbol">{slot}</span>
                      <span className="var-name">{config.variables[slot].name}</span>
                      <span className="var-value">= {config.variables[slot].value}</span>
                      <button 
                        onClick={() => clearVariable(slot)}
                        className="clear-var"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div className="empty-drop-zone">
                      <span className="drop-text">Drop variable {slot} here</span>
                    </div>
                  )}
                </DropZone>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Formula Builder */}
      <div className="formula-section">
        <h6>✏️ Build Formula</h6>
        
        <div className="formula-builder">
          <div className="form-group">
            <label>Result Name</label>
            <input
              type="text"
              value={config.resultName || 'result'}
              onChange={(e) => setConfig({ ...config, resultName: e.target.value })}
              className="form-input"
              placeholder="e.g., total, sum, average"
            />
          </div>

          <div className="formula-input-area">
            <label>Formula</label>
            <div className="formula-builder-container">
              <input
                type="text"
                value={config.formula || ''}
                onChange={(e) => setConfig({ ...config, formula: e.target.value })}
                className="form-input formula-input"
                placeholder="e.g., A + B * C - D"
              />
              
              {/* Quick Insert Buttons */}
              <div className="formula-buttons">
                <button onClick={() => insertToFormula('A')}>A</button>
                <button onClick={() => insertToFormula('B')}>B</button>
                <button onClick={() => insertToFormula('C')}>C</button>
                <button onClick={() => insertToFormula('D')}>D</button>
                <button onClick={() => insertToFormula(' + ')}>+</button>
                <button onClick={() => insertToFormula(' - ')}>-</button>
                <button onClick={() => insertToFormula(' * ')}>×</button>
                <button onClick={() => insertToFormula(' / ')}>÷</button>
                <button onClick={() => insertToFormula('(')}>(</button>
                <button onClick={() => insertToFormula(')')}>)</button>
              </div>
            </div>
          </div>

          {/* Result Format */}
          <div className="form-row">
            <div className="form-group">
              <label>Format</label>
              <select
                value={config.resultFormat || 'number'}
                onChange={(e) => setConfig({ ...config, resultFormat: e.target.value })}
                className="form-select"
              >
                <option value="number">Number</option>
                <option value="currency">Currency</option>
                <option value="percentage">Percentage</option>
                <option value="integer">Integer</option>
              </select>
            </div>
            <div className="form-group">
              <label>Decimals</label>
              <input
                type="number"
                value={config.decimals || 2}
                onChange={(e) => setConfig({ ...config, decimals: parseInt(e.target.value) || 0 })}
                className="form-input"
                min="0"
                max="10"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Live Calculation */}
      <div className="calculation-preview">
        <h6>🎯 Live Preview</h6>
        <div className="preview-container">
          <div className="current-variables">
            {Object.entries(config.variables || {}).map(([slot, variable]) => (
              <span key={slot} className="var-display">
                {slot} = {variable.value}
              </span>
            ))}
          </div>
          
          <div className="formula-display">
            <strong>Formula:</strong> {config.formula || 'Enter formula above'}
          </div>
          
          <div className="result-display">
            <strong>Result:</strong> 
            <span className={`result-value ${getCalculationStatus()}`}>
              {calculateResult()}
            </span>
          </div>
          
          <button
            onClick={testCalculation}
            className="btn btn-primary btn-sm"
          >
            🧪 Test Calculation
          </button>
        </div>
      </div>

      <DragOverlay>
        {activeId ? (
          <div className="drag-overlay-input">
            {availableInputs.find(input => `input-${input.id}` === activeId)?.name}
          </div>
        ) : null}
      </DragOverlay>
    </div>
  </DndContext>
);

// Helper Functions
const insertToFormula = (text) => {
  const currentFormula = config.formula || '';
  setConfig({ ...config, formula: currentFormula + text });
};

const clearVariable = (slot) => {
  const newVariables = { ...config.variables };
  delete newVariables[slot];
  setConfig({ ...config, variables: newVariables });
};

// Handle drag end for calculator variables
const handleCalculatorDragEnd = (event) => {
  const { active, over } = event;
  
  if (!over) return;
  
  const draggedInput = availableInputs.find(input => 
    `input-${input.id}` === active.id
  );
  
  if (!draggedInput) return;
  
  // Check if dropped on calculator variable slot
  if (over.id.startsWith('calc-var-')) {
    const slot = over.id.replace('calc-var-', '');
    
    setConfig({
      ...config,
      variables: {
        ...config.variables,
        [slot]: {
          id: draggedInput.id,
          name: draggedInput.name,
          value: parseFloat(draggedInput.value) || 0,
          type: draggedInput.type
        }
      }
    });
  }
};

// Calculate result with proper error handling
const calculateResult = () => {
  try {
    if (!config.formula) return 'No formula';
    if (!config.variables || Object.keys(config.variables).length === 0) {
      return 'No variables assigned';
    }
    
    let formula = config.formula;
    
    // Replace variable letters with their values
    Object.entries(config.variables).forEach(([slot, variable]) => {
      const regex = new RegExp(`\\b${slot}\\b`, 'g');
      formula = formula.replace(regex, variable.value);
    });
    
    // Check if all variables are replaced
    if (formula.match(/[A-D]/)) {
      return 'Missing variables';
    }
    
    // Safely evaluate the formula
    const result = Function('"use strict"; return (' + formula + ')')();
    
    if (isNaN(result) || !isFinite(result)) {
      return 'Invalid calculation';
    }
    
    // Format result
    return formatResult(result);
    
  } catch (error) {
    return `Error: ${error.message}`;
  }
};

const formatResult = (result) => {
  const decimals = config.decimals || 2;
  
  switch (config.resultFormat) {
    case 'currency':
      return `$${result.toFixed(decimals)}`;
    case 'percentage':
      return `${result.toFixed(decimals)}%`;
    case 'integer':
      return Math.round(result).toString();
    default:
      return result.toFixed(decimals);
  }
};

const getCalculationStatus = () => {
  const result = calculateResult();
  if (result.startsWith('Error') || result === 'Invalid calculation' || 
      result === 'Missing variables' || result === 'No formula' || 
      result === 'No variables assigned') {
    return 'error';
  }
  return 'success';
};

const testCalculation = () => {
  const result = calculateResult();
  console.log('Calculation Test:', {
    formula: config.formula,
    variables: config.variables,
    result: result
  });
};



  const renderAvailableInputs = () => {
    if (availableInputs.length === 0) {
      return (
        <div className="no-inputs-message">
          <p>⚠️ No input values available</p>
          <small>Connect an Inputs tool to see available values here</small>
        </div>
      );
    }

    return (
      <div className="available-inputs-section">
        <h6>📥 Available Input Values</h6>
        <div className="available-inputs-list">
          {availableInputs.map(inputValue => (
            <DraggableInputValue key={inputValue.id} inputValue={inputValue} />
          ))}
        </div>
        <div className="drag-instruction">
          💡 Drag these values to configuration areas below
        </div>
      </div>
    );
  };

  const renderMappedValue = (mappingKey, label) => {
    const mappedInput = config.mappedInputs?.[mappingKey];
    const inputValue = availableInputs.find(input => input.name === mappedInput);

    return (
      <DropZone id={mappingKey} className="mapping-drop-zone">
        {inputValue ? (
          <div className="mapped-value">
            <span className="mapped-label">{label}:</span>
            <div className="mapped-input">
              <span className="mapped-name">{inputValue.name}</span>
              <span className="mapped-value-display">({inputValue.value})</span>
              <button 
                onClick={() => clearMapping(mappingKey)}
                className="clear-mapping"
              >
                ✕
              </button>
            </div>
          </div>
        ) : (
          <div className="empty-mapping">
            <span className="mapping-label">{label}:</span>
            <span className="drop-placeholder">Drop input value here</span>
          </div>
        )}
      </DropZone>
    );
  };

  const renderMatrixDimensionEditor = (type, dimensions) => {
    return (
      <div className="dimension-editor">
        {dimensions.map((dimension, dimensionIndex) => (
          <div key={dimension.id} className="dimension-config">
            <div className="dimension-header">
              <span className="dimension-name">{dimension.name}</span>
              <button 
                onClick={() => removeFromMatrix(type, dimensionIndex)}
                className="remove-dimension"
              >
                ✕ Remove
              </button>
            </div>
            
            <div className="dimension-values">
              <label>Values/Ranges:</label>
              {dimension.values?.map((value, valueIndex) => (
                <div key={valueIndex} className="value-input-row">
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => {
                      const newValues = [...dimension.values];
                      newValues[valueIndex] = e.target.value;
                      updateMatrixDimensionValues(type, dimensionIndex, newValues);
                    }}
                    className="form-input value-input"
                    placeholder={`${type === 'row' ? 'Row' : 'Column'} value`}
                  />
                  <button
                    onClick={() => removeValueFromDimension(type, dimensionIndex, valueIndex)}
                    className="btn-delete-small"
                  >
                    ✕
                  </button>
                </div>
              ))}
              
              <button
                onClick={() => addValueToDimension(type, dimensionIndex)}
                className="btn btn-secondary btn-sm add-value-btn"
              >
                + Add Value
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderMatrixTable = () => {
    const rows = config.matrixRows || [];
    const columns = config.matrixColumns || [];

    if (rows.length === 0 || columns.length === 0) {
      return (
        <div className="matrix-placeholder">
          <p>📊 Drag variables to Rows and Columns to generate the matrix table</p>
        </div>
      );
    }

    // Calculate all row values and column values
    const allRowValues = rows.reduce((acc, row) => [...acc, ...(row.values || [])], []);
    const allColumnValues = columns.reduce((acc, col) => [...acc, ...(col.values || [])], []);

    return (
      <div className="matrix-table-section">
        <div className="matrix-table-header">
          <h6>📊 Dynamic Matrix Table</h6>
          <div className="table-actions">
            <button onClick={exportMatrixData} className="btn btn-secondary btn-sm">
              📤 Export Data
            </button>
            <button onClick={clearMatrixData} className="btn btn-secondary btn-sm">
              🗑️ Clear Values
            </button>
          </div>
        </div>
        
        <div className="matrix-table-container">
          <table className="matrix-table">
            <thead>
              <tr>
                <th className="corner-cell">
                  {rows[0]?.name} / {columns[0]?.name}
                </th>
                {columns.map(col => 
                  col.values?.map(colValue => (
                    <th key={`${col.id}-${colValue}`} className="column-header">
                      <div className="header-content">
                        <span className="header-title">{colValue}</span>
                        <span className="header-subtitle">{col.name}</span>
                      </div>
                    </th>
                  ))
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map(row => 
                row.values?.map(rowValue => (
                  <tr key={`${row.id}-${rowValue}`}>
                    <td className="row-header">
                      <div className="header-content">
                        <span className="header-title">{rowValue}</span>
                        <span className="header-subtitle">{row.name}</span>
                      </div>
                    </td>
                    {columns.map(col => 
                      col.values?.map(colValue => {
                        const cellKey = `${rowValue}|${colValue}`;
                        return (
                          <td key={cellKey} className="data-cell">
                            <EditableCell
                              value={matrixData[cellKey] || ''}
                              onChange={handleCellValueChange}
                              rowKey={rowValue}
                              colKey={colValue}
                              cellType="number"
                            />
                          </td>
                        );
                      })
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Statistics */}
        <div className="matrix-statistics">
          <div className="stat-item">
            <strong>Dimensions:</strong> {allRowValues.length} rows × {allColumnValues.length} columns
          </div>
          <div className="stat-item">
            <strong>Total Cells:</strong> {allRowValues.length * allColumnValues.length}
          </div>
          <div className="stat-item">
            <strong>Filled Cells:</strong> {Object.keys(matrixData).filter(key => matrixData[key]).length}
          </div>
        </div>
      </div>
    );
  };

  const renderInputsConfig = () => {
  // Convert variables to array if it's an object (from calculator tool)
  let variablesArray = config.variables || [];
  
  // Check if variables is an object (from calculator tool) and convert to array
  if (!Array.isArray(variablesArray) && typeof variablesArray === 'object') {
    variablesArray = Object.entries(variablesArray).map(([key, value]) => ({
      id: value.id || `var-${key}`,
      name: value.name || key,
      type: value.type || 'number',
      label: value.label || value.name || key,
      value: value.value || '',
      description: value.description || ''
    }));
  }
  
  return (
    <div className="config-section">
      <h4>Input Variables Configuration</h4>
      <p>Define variables that will be available for other tools to use.</p>
      
      <div className="variables-section">
        <div className="section-header">
          <h5>📋 Input Variables</h5>
          <button
            onClick={() => {
              const newVariable = {
                id: `var-${Date.now()}`,
                name: `variable_${(variablesArray.length || 0) + 1}`,
                type: 'number',
                label: '',
                value: '',
                description: ''
              };
              setConfig({
                ...config,
                variables: [...variablesArray, newVariable]
              });
            }}
            className="btn btn-primary btn-sm"
          >
            ➕ Add Variable
          </button>
        </div>

        <div className="variables-list">
          {variablesArray.map((variable, index) => (
            <div key={variable.id} className="variable-item">
              <div className="variable-info">
                <div className="form-row">
                  <div className="form-group">
                    <label>Variable Name</label>
                    <input
                      type="text"
                      value={variable.name}
                      onChange={(e) => {
                        const newVariables = [...variablesArray];
                        newVariables[index] = { ...variable, name: e.target.value };
                        setConfig({ ...config, variables: newVariables });
                      }}
                      className="form-input"
                      placeholder="e.g., weight, price, distance"
                    />
                  </div>
                  <div className="form-group">
                    <label>Type</label>
                    <select
                      value={variable.type}
                      onChange={(e) => {
                        const newVariables = [...variablesArray];
                        newVariables[index] = { ...variable, type: e.target.value };
                        setConfig({ ...config, variables: newVariables });
                      }}
                      className="form-select"
                    >
                      <option value="number">Number</option>
                      <option value="text">Text</option>
                      <option value="boolean">Boolean</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Value</label>
                    <input
                      type={variable.type === 'number' ? 'number' : 'text'}
                      value={variable.value || ''}
                      onChange={(e) => {
                        const newVariables = [...variablesArray];
                        newVariables[index] = { ...variable, value: e.target.value };
                        setConfig({ ...config, variables: newVariables });
                      }}
                      className="form-input"
                      placeholder="Enter value"
                    />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <input
                      type="text"
                      value={variable.description || ''}
                      onChange={(e) => {
                        const newVariables = [...variablesArray];
                        newVariables[index] = { ...variable, description: e.target.value };
                        setConfig({ ...config, variables: newVariables });
                      }}
                      className="form-input"
                      placeholder="Description"
                    />
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  const newVariables = variablesArray.filter((_, i) => i !== index);
                  setConfig({ ...config, variables: newVariables });
                }}
                className="btn-delete"
                title="Delete variable"
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

  const renderMatrixConfig = () => (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="config-section">
        <h4>Matrix Pivot Table Configuration</h4>
        
        <div className="matrix-config-layout">
          {/* Left Panel - Available Inputs */}
          <div className="matrix-left-panel">
            {renderAvailableInputs()}
          </div>

          {/* Right Panel - Matrix Configuration */}
          <div className="matrix-right-panel">
            {/* Rows Configuration */}
            <div className="matrix-dimension-section">
              <h6>📊 Matrix Rows</h6>
              <DropZone id="matrix-rows" className="matrix-drop-zone rows-zone">
                {config.matrixRows && config.matrixRows.length > 0 ? (
                  <div className="assigned-dimensions">
                    {config.matrixRows.map((row, index) => (
                      <div key={row.id} className="assigned-dimension">
                        <span className="dimension-name">{row.name}</span>
                        <span className="dimension-values">({row.values?.length || 0} values)</span>
                        <button 
                          onClick={() => removeFromMatrix('row', index)}
                          className="remove-dimension"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="drop-placeholder">
                    Drop variables here to create table rows
                  </div>
                )}
              </DropZone>
              
              {/* Manual Row Configuration */}
              {config.matrixRows && config.matrixRows.length > 0 && (
                <div className="manual-config-section">
                  <h6>✏️ Configure Row Values</h6>
                  {renderMatrixDimensionEditor('row', config.matrixRows)}
                </div>
              )}
            </div>

            {/* Columns Configuration */}
            <div className="matrix-dimension-section">
              <h6>📈 Matrix Columns</h6>
              <DropZone id="matrix-columns" className="matrix-drop-zone columns-zone">
                {config.matrixColumns && config.matrixColumns.length > 0 ? (
                  <div className="assigned-dimensions">
                    {config.matrixColumns.map((col, index) => (
                      <div key={col.id} className="assigned-dimension">
                        <span className="dimension-name">{col.name}</span>
                        <span className="dimension-values">({col.values?.length || 0} values)</span>
                        <button 
                          onClick={() => removeFromMatrix('column', index)}
                          className="remove-dimension"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="drop-placeholder">
                    Drop variables here to create table columns
                  </div>
                )}
              </DropZone>
              
              {/* Manual Column Configuration */}
              {config.matrixColumns && config.matrixColumns.length > 0 && (
                <div className="manual-config-section">
                  <h6>✏️ Configure Column Values</h6>
                  {renderMatrixDimensionEditor('column', config.matrixColumns)}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Dynamic Matrix Table */}
        {renderMatrixTable()}

        {/* Instructions */}
        <div className="matrix-instructions">
          <h6>📖 How to Use the Matrix Table</h6>
          <ul>
            <li><strong>Drag variables</strong> from the left panel to Rows or Columns areas</li>
            <li><strong>Configure values</strong> manually using the "Configure Values" sections</li>
            <li><strong>Add/remove values</strong> for each dimension as needed</li>
            <li><strong>Double-click cells</strong> to enter values manually</li>
            <li><strong>Export data</strong> to see all filled cells in structured format</li>
          </ul>
        </div>

        <DragOverlay>
          {activeId ? (
            <div className="drag-overlay-input">
              {availableInputs.find(input => `input-${input.id}` === activeId)?.name}
            </div>
          ) : null}
        </DragOverlay>
      </div>
    </DndContext>
  );

  // SIMPLIFIED: Multi-Condition If-Else Configuration (NO GROUP LOGIC)
  const renderIfElseConfig = () => (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="config-section">
        <h4>Multi-Condition If-Else Configuration</h4>
        
        {renderAvailableInputs()}
        
        {/* Condition Groups - INDEPENDENT EXECUTION */}
        <div className="condition-groups-section">
          <h6>📋 Condition Groups (Execute Independently)</h6>
          <p className="groups-description">Each group evaluates its conditions independently and applies its own modifications.</p>
          
          {(config.conditionGroups || []).map((group, groupIndex) => (
            <div key={group.id} className="condition-group">
              <div className="group-header">
                <span className="group-title">Group {groupIndex + 1}</span>
                <div className="group-actions">
                  <select
                    value={group.logicalOperator || 'AND'}
                    onChange={(e) => {
                      const newGroups = [...config.conditionGroups];
                      newGroups[groupIndex] = { ...group, logicalOperator: e.target.value };
                      setConfig({ ...config, conditionGroups: newGroups });
                    }}
                    className="form-select group-operator-select"
                  >
                    <option value="AND">ALL conditions (AND)</option>
                    <option value="OR">ANY condition (OR)</option>
                  </select>
                  <button
                    onClick={() => {
                      if (window.confirm('Delete this condition group?')) {
                        const newGroups = config.conditionGroups.filter((_, i) => i !== groupIndex);
                        setConfig({ ...config, conditionGroups: newGroups });
                      }
                    }}
                    className="btn-delete-small"
                    disabled={config.conditionGroups.length <= 1}
                  >
                    🗑️
                  </button>
                </div>
              </div>

              {/* Conditions within the group */}
              <div className="conditions-list">
                {(group.conditions || []).map((condition, conditionIndex) => (
                  <div key={condition.id} className="condition-item">
                    <div className="condition-header">
                      <input
                        type="text"
                        value={condition.description || ''}
                        onChange={(e) => {
                          const newGroups = [...config.conditionGroups];
                          newGroups[groupIndex].conditions[conditionIndex] = { 
                            ...condition, 
                            description: e.target.value 
                          };
                          setConfig({ ...config, conditionGroups: newGroups });
                        }}
                        className="form-input condition-description"
                        placeholder={`Condition ${conditionIndex + 1} description`}
                      />
                      <button
                        onClick={() => {
                          const newGroups = [...config.conditionGroups];
                          newGroups[groupIndex].conditions = group.conditions.filter((_, i) => i !== conditionIndex);
                          setConfig({ ...config, conditionGroups: newGroups });
                        }}
                        className="btn-delete-small"
                        disabled={group.conditions.length <= 1}
                      >
                        ✕
                      </button>
                    </div>

                    <div className="condition-builder">
                      <div className="condition-row">
                        {renderMappedValue(`${group.id}_${condition.id}_leftValue`, 'Left Value')}
                        
                        <select
                          value={condition.operator || '>'}
                          onChange={(e) => {
                            const newGroups = [...config.conditionGroups];
                            newGroups[groupIndex].conditions[conditionIndex] = { 
                              ...condition, 
                              operator: e.target.value 
                            };
                            setConfig({ ...config, conditionGroups: newGroups });
                          }}
                          className="form-select operator-select"
                        >
                          <option value=">">Greater than</option>
                          <option value="<">Less than</option>
                          <option value=">=">Greater or equal</option>
                          <option value="<=">Less or equal</option>
                          <option value="==">Equal to</option>
                          <option value="!=">Not equal to</option>
                        </select>
                        
                        {renderMappedValue(`${group.id}_${condition.id}_rightValue`, 'Right Value')}
                        
                        <div className="manual-value">
                          <label>Or manual value:</label>
                          <input
                            type="number"
                            value={condition.rightValue || ''}
                            onChange={(e) => {
                              const newGroups = [...config.conditionGroups];
                              newGroups[groupIndex].conditions[conditionIndex] = { 
                                ...condition, 
                                rightValue: e.target.value 
                              };
                              setConfig({ ...config, conditionGroups: newGroups });
                            }}
                            className="form-input"
                            placeholder="Manual value"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  onClick={() => {
                    const newCondition = {
                      id: `cond-${Date.now()}`,
                      leftValue: null,
                      operator: '>',
                      rightValue: null,
                      description: ''
                    };
                    const newGroups = [...config.conditionGroups];
                    newGroups[groupIndex].conditions = [...group.conditions, newCondition];
                    setConfig({ ...config, conditionGroups: newGroups });
                  }}
                  className="btn btn-secondary btn-sm add-condition-btn"
                >
                  + Add Condition to Group
                </button>
              </div>

              {/* Variable Modifications for this group */}
              <div className="group-modifications">
                <h7>🔄 Variable Modifications for this Group</h7>
                
                {/* True Actions for this group */}
                <div className="modifications-section group-modifications-section">
                  <h8>✅ When Group {groupIndex + 1} is TRUE:</h8>
                  <div className="modifications-list">
                    {(group.variableModifications?.trueActions || []).map((modification, modIndex) => (
                      <div key={modIndex} className="modification-item unified">
                        <select
                          value={modification.variableName || ''}
                          onChange={(e) => {
                            const newGroups = [...config.conditionGroups];
                            const isNewVariable = e.target.value === '___NEW_VARIABLE___';
                            if (!newGroups[groupIndex].variableModifications) {
                              newGroups[groupIndex].variableModifications = { trueActions: [], falseActions: [] };
                            }
                            newGroups[groupIndex].variableModifications.trueActions[modIndex] = { 
                              ...modification, 
                              variableName: isNewVariable ? '' : e.target.value,
                              isNewVariable: isNewVariable
                            };
                            setConfig({ ...config, conditionGroups: newGroups });
                          }}
                          className="form-select variable-select"
                        >
                          <option value="">Select Variable</option>
                          {availableInputs.map(input => (
                            <option key={input.id} value={input.name}>{input.name} (modify)</option>
                          ))}
                          <option value="___NEW_VARIABLE___">+ Create New Variable</option>
                        </select>
                        
                        {modification.isNewVariable ? (
                          <div className="new-variable-inline">
                            <input
                              type="text"
                              value={modification.variableName || ''}
                              onChange={(e) => {
                                const newGroups = [...config.conditionGroups];
                                newGroups[groupIndex].variableModifications.trueActions[modIndex] = { 
                                  ...modification, 
                                  variableName: e.target.value 
                                };
                                setConfig({ ...config, conditionGroups: newGroups });
                              }}
                              className="form-input new-var-name"
                              placeholder="New variable name"
                            />
                            
                            <select
                              value={modification.variableType || 'number'}
                              onChange={(e) => {
                                const newGroups = [...config.conditionGroups];
                                newGroups[groupIndex].variableModifications.trueActions[modIndex] = { 
                                  ...modification, 
                                  variableType: e.target.value 
                                };
                                setConfig({ ...config, conditionGroups: newGroups });
                              }}
                              className="form-select var-type-select"
                            >
                              <option value="number">Number</option>
                              <option value="text">Text</option>
                              <option value="boolean">Boolean</option>
                            </select>
                            
                            <input
                              type="text"
                              value={modification.value || ''}
                              onChange={(e) => {
                                const newGroups = [...config.conditionGroups];
                                newGroups[groupIndex].variableModifications.trueActions[modIndex] = { 
                                  ...modification, 
                                  value: e.target.value 
                                };
                                setConfig({ ...config, conditionGroups: newGroups });
                              }}
                              className="form-input value-input"
                              placeholder="Value or ${variable} expression"
                            />
                          </div>
                        ) : (
                          <div className="modify-variable-inline">
                            <select
                              value={modification.action || 'set'}
                              onChange={(e) => {
                                const newGroups = [...config.conditionGroups];
                                newGroups[groupIndex].variableModifications.trueActions[modIndex] = { 
                                  ...modification, 
                                  action: e.target.value 
                                };
                                setConfig({ ...config, conditionGroups: newGroups });
                              }}
                              className="form-select action-select"
                            >
                              <option value="set">Set to</option>
                              <option value="add">Add</option>
                              <option value="subtract">Subtract</option>
                              <option value="multiply">Multiply by</option>
                              <option value="divide">Divide by</option>
                            </select>
                            
                            <input
                              type="number"
                              value={modification.value || ''}
                              onChange={(e) => {
                                const newGroups = [...config.conditionGroups];
                                newGroups[groupIndex].variableModifications.trueActions[modIndex] = { 
                                  ...modification, 
                                  value: e.target.value 
                                };
                                setConfig({ ...config, conditionGroups: newGroups });
                              }}
                              className="form-input value-input"
                              placeholder="Value"
                              step="0.01"
                            />
                          </div>
                        )}
                        
                        <button
                          onClick={() => {
                            const newGroups = [...config.conditionGroups];
                            newGroups[groupIndex].variableModifications.trueActions = 
                              newGroups[groupIndex].variableModifications.trueActions.filter((_, i) => i !== modIndex);
                            setConfig({ ...config, conditionGroups: newGroups });
                          }}
                          className="btn-delete-small"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    
                    <button
                      onClick={() => {
                        const newGroups = [...config.conditionGroups];
                        if (!newGroups[groupIndex].variableModifications) {
                          newGroups[groupIndex].variableModifications = { trueActions: [], falseActions: [] };
                        }
                        newGroups[groupIndex].variableModifications.trueActions.push({ 
                          variableName: '', 
                          action: 'set', 
                          value: '', 
                          isNewVariable: false 
                        });
                        setConfig({ ...config, conditionGroups: newGroups });
                      }}
                      className="btn btn-secondary btn-sm"
                    >
                      + Add TRUE Action
                    </button>
                  </div>
                </div>

                {/* False Actions for this group */}
                <div className="modifications-section group-modifications-section">
                  <h8>❌ When Group {groupIndex + 1} is FALSE:</h8>
                  <div className="modifications-list">
                    {(group.variableModifications?.falseActions || []).map((modification, modIndex) => (
                      <div key={modIndex} className="modification-item unified">
                        <select
                          value={modification.variableName || ''}
                          onChange={(e) => {
                            const newGroups = [...config.conditionGroups];
                            const isNewVariable = e.target.value === '___NEW_VARIABLE___';
                            if (!newGroups[groupIndex].variableModifications) {
                              newGroups[groupIndex].variableModifications = { trueActions: [], falseActions: [] };
                            }
                            newGroups[groupIndex].variableModifications.falseActions[modIndex] = { 
                              ...modification, 
                              variableName: isNewVariable ? '' : e.target.value,
                              isNewVariable: isNewVariable
                            };
                            setConfig({ ...config, conditionGroups: newGroups });
                          }}
                          className="form-select variable-select"
                        >
                          <option value="">Select Variable</option>
                          {availableInputs.map(input => (
                            <option key={input.id} value={input.name}>{input.name} (modify)</option>
                          ))}
                          <option value="___NEW_VARIABLE___">+ Create New Variable</option>
                        </select>
                        
                        {modification.isNewVariable ? (
                          <div className="new-variable-inline">
                            <input
                              type="text"
                              value={modification.variableName || ''}
                              onChange={(e) => {
                                const newGroups = [...config.conditionGroups];
                                newGroups[groupIndex].variableModifications.falseActions[modIndex] = { 
                                  ...modification, 
                                  variableName: e.target.value 
                                };
                                setConfig({ ...config, conditionGroups: newGroups });
                              }}
                              className="form-input new-var-name"
                              placeholder="New variable name"
                            />
                            
                            <select
                              value={modification.variableType || 'number'}
                              onChange={(e) => {
                                const newGroups = [...config.conditionGroups];
                                newGroups[groupIndex].variableModifications.falseActions[modIndex] = { 
                                  ...modification, 
                                  variableType: e.target.value 
                                };
                                setConfig({ ...config, conditionGroups: newGroups });
                              }}
                              className="form-select var-type-select"
                            >
                              <option value="number">Number</option>
                              <option value="text">Text</option>
                              <option value="boolean">Boolean</option>
                            </select>
                            
                            <input
                              type="text"
                              value={modification.value || ''}
                              onChange={(e) => {
                                const newGroups = [...config.conditionGroups];
                                newGroups[groupIndex].variableModifications.falseActions[modIndex] = { 
                                  ...modification, 
                                  value: e.target.value 
                                };
                                setConfig({ ...config, conditionGroups: newGroups });
                              }}
                              className="form-input value-input"
                              placeholder="Value or ${variable} expression"
                            />
                          </div>
                        ) : (
                          <div className="modify-variable-inline">
                            <select
                              value={modification.action || 'set'}
                              onChange={(e) => {
                                const newGroups = [...config.conditionGroups];
                                newGroups[groupIndex].variableModifications.falseActions[modIndex] = { 
                                  ...modification, 
                                  action: e.target.value 
                                };
                                setConfig({ ...config, conditionGroups: newGroups });
                              }}
                              className="form-select action-select"
                            >
                              <option value="set">Set to</option>
                              <option value="add">Add</option>
                              <option value="subtract">Subtract</option>
                              <option value="multiply">Multiply by</option>
                              <option value="divide">Divide by</option>
                            </select>
                            
                            <input
                              type="number"
                              value={modification.value || ''}
                              onChange={(e) => {
                                const newGroups = [...config.conditionGroups];
                                newGroups[groupIndex].variableModifications.falseActions[modIndex] = { 
                                  ...modification, 
                                  value: e.target.value 
                                };
                                setConfig({ ...config, conditionGroups: newGroups });
                              }}
                              className="form-input value-input"
                              placeholder="Value"
                              step="0.01"
                            />
                          </div>
                        )}
                        
                        <button
                          onClick={() => {
                            const newGroups = [...config.conditionGroups];
                            newGroups[groupIndex].variableModifications.falseActions = 
                              newGroups[groupIndex].variableModifications.falseActions.filter((_, i) => i !== modIndex);
                            setConfig({ ...config, conditionGroups: newGroups });
                          }}
                          className="btn-delete-small"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    
                    <button
                      onClick={() => {
                        const newGroups = [...config.conditionGroups];
                        if (!newGroups[groupIndex].variableModifications) {
                          newGroups[groupIndex].variableModifications = { trueActions: [], falseActions: [] };
                        }
                        newGroups[groupIndex].variableModifications.falseActions.push({ 
                          variableName: '', 
                          action: 'set', 
                          value: '', 
                          isNewVariable: false 
                        });
                        setConfig({ ...config, conditionGroups: newGroups });
                      }}
                      className="btn btn-secondary btn-sm"
                    >
                      + Add FALSE Action
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <button
            onClick={() => {
              const newGroup = {
                id: `group-${Date.now()}`,
                conditions: [
                  {
                    id: `cond-${Date.now()}`,
                    leftValue: null,
                    operator: '>',
                    rightValue: null,
                    description: ''
                  }
                ],
                logicalOperator: 'AND',
                variableModifications: {
                  trueActions: [],
                  falseActions: []
                }
              };
              setConfig({
                ...config,
                conditionGroups: [...(config.conditionGroups || []), newGroup]
              });
            }}
            className="btn btn-primary btn-sm add-group-btn"
          >
            ➕ Add Condition Group
          </button>
        </div>

        {/* SIMPLIFIED Instructions */}
        <div className="multi-condition-instructions">
          <h6>📖 How Independent Multi-Condition Logic Works</h6>
          <div className="instruction-sections">
            <div className="instruction-section">
              <h7>🏗️ Structure</h7>
              <ul>
                <li><strong>Independent Groups:</strong> Each group evaluates and executes separately</li>
                <li><strong>Within Groups:</strong> Use AND/OR to combine conditions in the same group</li>
                <li><strong>Sequential Execution:</strong> Groups execute in order, each can modify variables</li>
              </ul>
            </div>
            
            <div className="instruction-section">
              <h7>🔄 Variable Modifications</h7>
              <ul>
                <li><strong>Group-Specific:</strong> Each group has its own variable modifications</li>
                <li><strong>Execution Order:</strong> Groups execute sequentially from top to bottom</li>
                <li><strong>Cumulative Effect:</strong> Later groups can work with variables modified by earlier groups</li>
              </ul>
            </div>
            
            <div className="instruction-section">
              <h7>💡 Examples</h7>
              <ul>
                <li><strong>Group 1:</strong> (weight jjj 5 AND distance jjj 100) → Create discount = 10</li>
                <li><strong>Group 2:</strong> (price jjj 1000 OR category == "premium") → Multiply price by 0.9</li>
                <li><strong>Execution:</strong> Both groups execute independently, each applying their own modifications</li>
              </ul>
            </div>
          </div>
        </div>

        <DragOverlay>
          {activeId ? (
            <div className="drag-overlay-input">
              {availableInputs.find(input => `input-${input.id}` === activeId)?.name}
            </div>
          ) : null}
        </DragOverlay>
      </div>
    </DndContext>
  );


  // Add this component inside ToolConfigModal.js
const VariableDropZone = ({ variableName, variableConfig, onDrop, onUnmap, onValueChange }) => {
  const { isOver, setNodeRef } = useDroppable({
    id: `variable-${variableName}`,
  });

  return (
    <div
      ref={setNodeRef}
      className={`border-2 border-dashed rounded-lg p-3 transition-colors ${
        isOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300'
      }`}
    >
      {variableConfig.mapped ? (
        <div className="flex items-center justify-between">
          <div className="text-sm">
            <span className="text-green-600 font-medium">✓ Mapped</span>
            <div className="text-xs text-gray-500">Value: {variableConfig.value}</div>
          </div>
          <button
            onClick={onUnmap}
            className="text-red-500 hover:text-red-700 text-xs"
          >
            Unmap
          </button>
        </div>
      ) : (
        <div>
          <div className="text-sm text-gray-500 mb-2">
            {isOver ? 'Drop input value here' : 'Drag input value here or set manual value'}
          </div>
          <input
            type="number"
            value={variableConfig.value || 0}
            onChange={(e) => onValueChange(parseFloat(e.target.value) || 0)}
            className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
            placeholder="Manual value"
          />
        </div>
      )}
    </div>
  );
};





  const renderTimeConfig = () => (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="config-section">
        <h4>Time-based Configuration</h4>
        
        {renderAvailableInputs()}
        
        <div className="time-setup">
          <div className="base-value-section">
            <h6>Base Value</h6>
            {renderMappedValue('baseValue', 'Base Price/Value')}
          </div>

          <div className="form-group">
            <label>Time Type</label>
            <select
              value={config.timeType || 'seasonal'}
              onChange={(e) => setConfig({ ...config, timeType: e.target.value })}
              className="form-select"
            >
              <option value="seasonal">Seasonal</option>
              <option value="daily">Daily Hours</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>

          <div className="form-group">
            <label>Time Periods</label>
            {config.periods?.map((period, index) => (
              <div key={index} className="period-row">
                <input
                  type="text"
                  value={period.name}
                  onChange={(e) => {
                    const newPeriods = [...config.periods];
                    newPeriods[index] = { ...period, name: e.target.value };
                    setConfig({ ...config, periods: newPeriods });
                  }}
                  className="form-input"
                  placeholder="Period name"
                />
                <input
                  type="number"
                  value={period.multiplier}
                  onChange={(e) => {
                    const newPeriods = [...config.periods];
                    newPeriods[index] = { ...period, multiplier: parseFloat(e.target.value) };
                    setConfig({ ...config, periods: newPeriods });
                  }}
                  className="form-input"
                  step="0.1"
                  placeholder="Multiplier"
                />
                <button
                  onClick={() => {
                    const newPeriods = config.periods.filter((_, i) => i !== index);
                    setConfig({ ...config, periods: newPeriods });
                  }}
                  className="btn-delete-small"
                >
                  ✕
                </button>
              </div>
            ))}
            
            <button
              onClick={() => {
                const newPeriod = {
                  name: 'New Period',
                  multiplier: 1.0,
                  months: [1]
                };
                setConfig({
                  ...config,
                  periods: [...(config.periods || []), newPeriod]
                });
              }}
              className="btn btn-secondary btn-sm"
            >
              + Add Period
            </button>
          </div>
        </div>

        <DragOverlay>
          {activeId ? (
            <div className="drag-overlay-input">
              {availableInputs.find(input => `input-${input.id}` === activeId)?.name}
            </div>
          ) : null}
        </DragOverlay>
      </div>
    </DndContext>
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content matrix-enhanced-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Configure {tool.type.charAt(0).toUpperCase() + tool.type.slice(1)} Tool</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        
        <div className="modal-body">
          {tool.type === 'calculator' && renderCalculatorConfig()}
          {tool.type === 'inputs' && renderInputsConfig()}
          {tool.type === 'matrix' && renderMatrixConfig()}
          {tool.type === 'if-else' && renderIfElseConfig()}
          {tool.type === 'time' && renderTimeConfig()}
        </div>
        
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSave}>
            💾 Save & Execute
          </button>
        </div>
      </div>
    </div>
  );
};

export default ToolConfigModal;
