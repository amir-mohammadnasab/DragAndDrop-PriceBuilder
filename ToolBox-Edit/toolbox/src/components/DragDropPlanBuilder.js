import React, { useState, useRef, useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import {
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';

import Toolbox from './Toolbox';
import Canvas from './Canvas';
import PlanMetadata from './PlanMetadata';
import ToolConfigModal from './ToolConfigModal';
import SavePlanModal from './SavePlanModal';

const DragDropPlanBuilder = () => {
  // Basic state
  const [canvasTools, setCanvasTools] = useState([]);
  const [connections, setConnections] = useState([]);
  const [selectedTool, setSelectedTool] = useState(null);
  const [configModal, setConfigModal] = useState({ isOpen: false, tool: null });
  const [saveModal, setSaveModal] = useState({ isOpen: false });
  const [connectingState, setConnectingState] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [dropPreview, setDropPreview] = useState(null);
  
  // Data flow state
  const [toolOutputs, setToolOutputs] = useState({});
  const [toolInputs, setToolInputs] = useState({});
  
  const canvasRef = useRef(null);
  const toolIdCounter = useRef(0);

  // Tool execution functions
  const executeInputsTool = useCallback((tool, inputs) => {
  const variables = tool.config.variables || [];
  const results = {};
  
  if (tool.config.outputFormat === 'individual') {
    variables.forEach(variable => {
      let value = variable.value;
      
      // اگر value یک object هست (مثلاً از if-else اومده)
      if (typeof value === 'object' && value !== null) {
        value = JSON.stringify(value);
      }
      
      value = parseValue(value, variable.type);
      results[variable.name] = value;
    });
  } else {
    const variablesObject = {};
    variables.forEach(variable => {
      let value = variable.value;
      
      // اگر value یک object هست
      if (typeof value === 'object' && value !== null) {
        value = JSON.stringify(value);
      }
      
      value = parseValue(value, variable.type);
      variablesObject[variable.name] = value;
    });
    results.variables = variablesObject;
  }
  return results;
}, []);
  
  const executeCalculatorTool = useCallback((tool, inputs) => {
    const config = tool.config;
    const formula = config.formula || 'a + b';
    const variables = config.variables || {};
    const resultVariable = config.resultVariable || 'result';
    const availableInputs = inputs.variables || {};
    
    const context = {};
    Object.entries(variables).forEach(([varName, varConfig]) => {
      if (varConfig.mapped && availableInputs[varName] !== undefined) {
        context[varName] = parseFloat(availableInputs[varName]) || 0;
      } else {
        context[varName] = parseFloat(varConfig.value) || 0;
      }
    });

    let result = 0;
    try {
      let evaluableFormula = formula;
      Object.entries(context).forEach(([varName, value]) => {
        const regex = new RegExp('\\b' + varName + '\\b', 'g');
        evaluableFormula = evaluableFormula.replace(regex, value.toString());
      });
      evaluableFormula = evaluableFormula.replace(/\s+/g, '').replace(/\^/g, '**');
      
      if (/^[0-9+\-*/.() ]+$/.test(evaluableFormula)) {
        const mathFunc = new Function('return ' + evaluableFormula);
        result = mathFunc();
        result = Math.round(result * 100) / 100;
      }
    } catch (error) {
      console.error('Calculator error:', error);
      result = 0;
    }

    return { [resultVariable]: result };
  }, []);

  const executeMatrixTool = useCallback((tool, inputs) => {
    const inputData = inputs.data || {};
    const weights = inputs.weights || tool.config.weights || [0.33, 0.33, 0.34];
    const criteria = tool.config.criteria || ['Quality', 'Features', 'Support'];
    
    let totalScore = 0;
    const details = {};
    
    criteria.forEach((criterion, index) => {
      const weight = weights[index] || 0;
      const score = inputData[criterion.toLowerCase()] || Math.random() * 10;
      const weightedScore = score * weight;
      totalScore += weightedScore;
      details[criterion] = { score, weight, weightedScore };
    });
    
    return {
      score: Math.round(totalScore * 100) / 100,
      details: details
    };
  }, []);

  const executeIfElseTool = useCallback((tool, inputs) => {
  console.log('=== IF/ELSE EXECUTION START ===');
  console.log('Tool:', tool);
  console.log('Raw inputs:', inputs);
  console.log('Tool inputs from state:', toolInputs[tool.id]); // ADD THIS LINE
  
  const config = tool.config || {};
  const conditionGroups = config.conditionGroups || [];
  
  // جمع‌آوری همه متغیرهای در دسترس
  let availableVariables = {};
  
  // اگر inputs مستقیماً variables داره
  if (inputs.variables && typeof inputs.variables === 'object') {
    availableVariables = { ...inputs.variables };
  }
  
  // اگر inputs خودش شامل متغیرهاست
  Object.entries(inputs).forEach(([key, value]) => {
    if (key !== 'variables' && value !== undefined) {
      availableVariables[key] = value;
    }
  });
  
  console.log('Available variables:', availableVariables);
  console.log('Mapped inputs:', config.mappedInputs);
  
  if (conditionGroups.length === 0) {
    console.warn('No condition groups defined');
    return { ...availableVariables, result: 0, condition: false };
  }
  
  // کپی از متغیرها برای تغییرات
  let workingVariables = { ...availableVariables };
  const groupResults = [];
  
  // اجرای هر گروه
  conditionGroups.forEach((group, groupIndex) => {
    console.log(`\n--- Evaluating Group ${groupIndex + 1} ---`);
    
    const conditions = group.conditions || [];
    const logicalOperator = group.logicalOperator || 'AND';
    
    // ارزیابی هر شرط
    const conditionResults = conditions.map((condition, condIndex) => {
      console.log(`\nEvaluating condition ${condIndex + 1}:`, condition);
      
      // مقدار سمت چپ
const leftMappingKey = `${group.id}_${condition.id}_leftValue`;
const leftMappedVar = config.mappedInputs?.[leftMappingKey];

console.log(`\nEvaluating LEFT value for condition ${condIndex + 1}:`);
console.log(`- Mapping key: ${leftMappingKey}`);
console.log(`- Mapped variable name: ${leftMappedVar}`);
console.log(`- Manual value in condition: ${condition.leftValue}`);

let leftValue;

// First priority: Check for mapped variable
if (leftMappedVar && workingVariables[leftMappedVar] !== undefined) {
  leftValue = parseFloat(workingVariables[leftMappedVar]);
  console.log(`✓ Using mapped variable '${leftMappedVar}' = ${workingVariables[leftMappedVar]} → ${leftValue}`);
} 
// Second priority: Check if manual value is a variable name
else if (condition.leftValue !== null && condition.leftValue !== undefined && condition.leftValue !== '') {
  const manualValue = String(condition.leftValue).trim();
  
  // Check if it's a variable name in workingVariables
  if (workingVariables[manualValue] !== undefined) {
    leftValue = parseFloat(workingVariables[manualValue]);
    console.log(`✓ Using variable name '${manualValue}' = ${workingVariables[manualValue]} → ${leftValue}`);
  } 
  // Otherwise treat as a number
  else {
    leftValue = parseFloat(manualValue);
    if (isNaN(leftValue)) {
      console.warn(`⚠️ Could not parse '${manualValue}' as number or variable, defaulting to 0`);
      leftValue = 0;
    } else {
      console.log(`✓ Using manual number: ${manualValue} → ${leftValue}`);
    }
  }
} else {
  console.warn('⚠️ No left value found, defaulting to 0');
  leftValue = 0;
}
      
      // مقدار سمت راست
const rightMappingKey = `${group.id}_${condition.id}_rightValue`;
const rightMappedVar = config.mappedInputs?.[rightMappingKey];

console.log(`\nEvaluating RIGHT value for condition ${condIndex + 1}:`);
console.log(`- Mapping key: ${rightMappingKey}`);
console.log(`- Mapped variable name: ${rightMappedVar}`);
console.log(`- Manual value in condition: ${condition.rightValue}`);

let rightValue;

// First priority: Check for mapped variable
if (rightMappedVar && workingVariables[rightMappedVar] !== undefined) {
  rightValue = parseFloat(workingVariables[rightMappedVar]);
  console.log(`✓ Using mapped variable '${rightMappedVar}' = ${workingVariables[rightMappedVar]} → ${rightValue}`);
} 
// Second priority: Check if manual value is a variable name
else if (condition.rightValue !== null && condition.rightValue !== undefined && condition.rightValue !== '') {
  const manualValue = String(condition.rightValue).trim();
  
  // Check if it's a variable name in workingVariables
  if (workingVariables[manualValue] !== undefined) {
    rightValue = parseFloat(workingVariables[manualValue]);
    console.log(`✓ Using variable name '${manualValue}' = ${workingVariables[manualValue]} → ${rightValue}`);
  } 
  // Otherwise treat as a number
  else {
    rightValue = parseFloat(manualValue);
    if (isNaN(rightValue)) {
      console.warn(`⚠️ Could not parse '${manualValue}' as number or variable, defaulting to 0`);
      rightValue = 0;
    } else {
      console.log(`✓ Using manual number: ${manualValue} → ${rightValue}`);
    }
  }
} else {
  console.warn('⚠️ No right value found, defaulting to 0');
  rightValue = 0;
}
      
      // مقایسه
      let result = false;
      const operator = condition.operator || '>';
      
      console.log(`Comparing: ${leftValue} ${operator} ${rightValue}`);
      
      switch (operator) {
        case '>': result = leftValue > rightValue; break;
        case '<': result = leftValue < rightValue; break;
        case '>=': result = leftValue >= rightValue; break;
        case '<=': result = leftValue <= rightValue; break;
        case '==': 
        case '===': result = Math.abs(leftValue - rightValue) < 0.0001; break;
        case '!=':
        case '!==': result = Math.abs(leftValue - rightValue) >= 0.0001; break;
        default: 
          console.warn('Unknown operator:', operator);
          result = false;
      }
      
      console.log(`Condition result: ${result}`);
      return result;
    });
    
    // نتیجه گروه
    let groupConditionMet = false;
    if (conditions.length === 0) {
      groupConditionMet = false;
    } else if (logicalOperator === 'AND') {
      groupConditionMet = conditionResults.every(r => r === true);
    } else {
      groupConditionMet = conditionResults.some(r => r === true);
    }
    
    console.log(`Group ${groupIndex + 1} result (${logicalOperator}):`, groupConditionMet);
    
    // اعمال تغییرات
    const modifications = group.variableModifications || {};
    const actions = groupConditionMet ? modifications.trueActions : modifications.falseActions;
    
    if (actions && actions.length > 0) {
      console.log(`\nApplying ${groupConditionMet ? 'TRUE' : 'FALSE'} actions:`);
      
      
      actions.forEach(action => {
        if (!action.variableName) return;
        
        const oldValue = workingVariables[action.variableName];
        
        if (action.isNewVariable) {
          // متغیر جدید
          const newValue = parseFloat(action.value) || 0;
          workingVariables[action.variableName] = newValue;
          console.log(`Created variable '${action.variableName}' = ${newValue}`);
        } else {
          // تغییر متغیر موجود
          const currentValue = parseFloat(workingVariables[action.variableName]) || 0;
          const actionValue = parseFloat(action.value) || 0;
          
          switch (action.action) {
            case 'set':
              workingVariables[action.variableName] = actionValue;
              break;
            case 'add':
              workingVariables[action.variableName] = currentValue + actionValue;
              break;
            case 'subtract':
              workingVariables[action.variableName] = currentValue - actionValue;
              break;
            case 'multiply':
              workingVariables[action.variableName] = currentValue * actionValue;
              break;
            case 'divide':
              if (actionValue !== 0) {
                workingVariables[action.variableName] = currentValue / actionValue;
              }
              break;
          }
          
          console.log(`Modified '${action.variableName}': ${oldValue} → ${workingVariables[action.variableName]} (${action.action} ${actionValue})`);
        }
      });
    }
    
    groupResults.push({
      groupId: group.id,
      conditionMet: groupConditionMet
    });
  });
  
  // Track which variables were created or modified by this if/else tool
const modifiedVariables = {};
const originalVariableNames = Object.keys(availableVariables);

// Only include variables that were:
// 1. Created new by this tool (not in original inputs)
// 2. Modified by this tool (different value than original)
Object.entries(workingVariables).forEach(([varName, value]) => {
  if (!originalVariableNames.includes(varName)) {
    // This is a new variable created by if/else
    modifiedVariables[varName] = value;
  } else if (availableVariables[varName] !== value) {
    // This variable was modified
    modifiedVariables[varName] = value;
  }
});

console.log('=== IF/ELSE OUTPUTS ===');
console.log('Original inputs:', availableVariables);
console.log('All working variables:', workingVariables);
console.log('Modified/Created variables only:', modifiedVariables);

// IMPORTANT: Return only the modified/created variables
return { variables: modifiedVariables };
}, []);

  const executeTimeTool = useCallback((tool, inputs) => {
    const basePrice = parseFloat(inputs.basePrice) || 100;
    const inputDate = inputs.date ? new Date(inputs.date) : new Date();
    const currentMonth = inputDate.getMonth() + 1;
    
    const periods = tool.config.periods || [];
    let factor = 1.0;
    
    const matchingPeriod = periods.find(period => {
      if (period.months && Array.isArray(period.months)) {
        return period.months.includes(currentMonth);
      }
      return false;
    });
    
    if (matchingPeriod) {
      factor = parseFloat(matchingPeriod.multiplier) || 1.0;
    }
    
    const adjustedPrice = basePrice * factor;
    
    return {
      adjustedPrice: Math.round(adjustedPrice * 100) / 100,
      factor: factor
    };
  }, []);

  // تابع کمکی برای ارزیابی یک شرط
const evaluateCondition = (condition, groupId, variables, mappedInputs) => {
  // دریافت مقدار سمت چپ
  const leftMappingKey = `${groupId}_${condition.id}_leftValue`;
  const leftInputName = mappedInputs?.[leftMappingKey];
  
  let leftValue;
  if (leftInputName && variables[leftInputName] !== undefined) {
    leftValue = parseFloat(variables[leftInputName]);
  } else if (condition.leftValue !== null && condition.leftValue !== undefined) {
    leftValue = parseFloat(condition.leftValue);
  } else {
    console.warn('No left value found for condition');
    return false;
  }
  
  // دریافت مقدار سمت راست
  const rightMappingKey = `${groupId}_${condition.id}_rightValue`;
  const rightInputName = mappedInputs?.[rightMappingKey];
  
  let rightValue;
  if (rightInputName && variables[rightInputName] !== undefined) {
    rightValue = parseFloat(variables[rightInputName]);
  } else if (condition.rightValue !== null && condition.rightValue !== undefined) {
    rightValue = parseFloat(condition.rightValue);
  } else {
    console.warn('No right value found for condition');
    return false;
  }
  
  console.log(`Comparing: ${leftValue} ${condition.operator} ${rightValue}`);
  
  // مقایسه با دقت بیشتر
  switch (condition.operator) {
    case '>': return leftValue > rightValue;
    case '<': return leftValue < rightValue;
    case '>=': return leftValue >= rightValue;
    case '<=': return leftValue <= rightValue;
    case '==': 
    case '===': return Math.abs(leftValue - rightValue) < 0.0001; // برای اعداد اعشاری
    case '!=':
    case '!==': return Math.abs(leftValue - rightValue) >= 0.0001;
    default: 
      console.warn('Unknown operator:', condition.operator);
      return false;
  }
};

// تابع برای ارزیابی عبارات (برای متغیرهای جدید)
const evaluateExpression = (expression, variables) => {
  if (typeof expression === 'number') return expression;
  
  let expr = String(expression);
  
  // جایگزینی متغیرها در عبارت
  Object.entries(variables).forEach(([varName, value]) => {
    const regex = new RegExp(`\\$\\{${varName}\\}`, 'g');
    expr = expr.replace(regex, value);
  });
  
  // اگر عدد ساده است
  const num = parseFloat(expr);
  if (!isNaN(num)) return num;
  
  // در غیر این صورت 0 برگردان
  return 0;
};

  // Main execution function
  const executeTool = useCallback((tool, inputs = {}) => {
    try {
      switch (tool.type) {
        case 'inputs':
          return executeInputsTool(tool, inputs);
        case 'calculator':
          return executeCalculatorTool(tool, inputs);
        case 'matrix':
          return executeMatrixTool(tool, inputs);
        case 'if-else':
          return executeIfElseTool(tool, inputs);
        case 'time':
          return executeTimeTool(tool, inputs);
        default:
          return {};
      }
    } catch (error) {
      console.error(`Error executing ${tool.type} tool:`, error);
      return { error: error.message };
    }
  }, [executeInputsTool, executeCalculatorTool, executeMatrixTool, executeIfElseTool, executeTimeTool]);

  

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Tool execution functions are defined above

  // Generate unique ID for tools
  const generateToolId = () => {
    return `tool_${toolIdCounter.current++}`;
  };

  // Default configurations for each tool type
  const getDefaultConfig = useCallback((toolType) => {
    switch (toolType) {
      case 'inputs':
        return {
          variables: [
            {
              id: 'var-1',
              name: 'weight',
              type: 'number',
              label: 'Weight (kg)',
              value: '1.5',
              required: false,
              description: 'Product weight in kilograms'
            },
            {
              id: 'var-2',
              name: 'distance',
              type: 'number',
              label: 'Distance (km)',
              value: '10',
              required: false,
              description: 'Delivery distance in kilometers'
            }
          ],
          outputFormat: 'object',
          hasExecuted: false
        };
      case 'matrix':
        return {
          criteria: ['Quality', 'Features', 'Support'],
          weights: [0.4, 0.4, 0.2],
          scoreRange: [1, 10],
          hasExecuted: false
        };
      case 'if-else':
  return {
    conditionGroups: [{
      id: 'group-1',
      conditions: [{
        id: 'cond-1',
        leftValue: '',  // Changed from null to ''
        operator: '>',
        rightValue: '0',  // Changed from '100' to '0'
        description: 'Default condition'
      }],
      logicalOperator: 'AND',
      variableModifications: {
        trueActions: [{
          variableName: 'result',
          action: 'set',
          value: '1',
          isNewVariable: true
        }],
        falseActions: [{
          variableName: 'result', 
          action: 'set',
          value: '0',
          isNewVariable: true
        }]
      }
    }],
    mappedInputs: {},
    hasExecuted: false
  };
        case 'calculator':
        return {
          formula: '',
          variables: {
            a: { mapped: false, value: 0, inputId: null },
            b: { mapped: false, value: 0, inputId: null }
          },
          resultVariable: 'result',
          hasExecuted: false
        };
      case 'time':
        return {
          timeType: 'seasonal',
          periods: [
            { name: 'Peak', multiplier: 1.2, months: [6, 7, 8] },
            { name: 'Off-peak', multiplier: 0.8, months: [12, 1, 2] }
          ],
          hasExecuted: false
        };
      default:
        return {};
    }
  }, []);

  // Define input/output ports for each tool
  const getToolInputs = useCallback((toolType) => {
    switch (toolType) {
      case 'inputs':
        return [];
      case 'matrix':
        return [
          { id: 'data', label: 'Input Data', type: 'object' },
        ];
      case 'calculator':
        return [
          { id: 'variables', label: 'Calculator Variables', type: 'object' }
        ];
      case 'if-else':
  return [
    { id: 'variables', label: 'Input Variables', type: 'object' }
  ];
      case 'time':
        return [
          { id: 'basePrice', label: 'Base Price', type: 'number' },
          { id: 'date', label: 'Target Date', type: 'date' }
        ];
      default:
        return [];
    }
  }, []);

  const getToolOutputs = useCallback((toolType, config = {}) => {
    switch (toolType) {
      case 'inputs':
        const variables = config.variables || [];
        if (config.outputFormat === 'individual') {
          return variables.map(variable => ({
            id: variable.name,
            label: variable.label || variable.name,
            type: variable.type
          }));
        } else {
          return [{
            id: 'variables',
            label: 'Variables Object',
            type: 'object'
          }];
        }
      case 'calculator':
        return [
          { id: config.resultVariable || 'result', label: `Result (${config.resultVariable || 'result'})`, type: 'number' }
        ];
      case 'matrix':
        return [
          { id: 'score', label: 'Matrix Score', type: 'number' },
        ];
      case 'if-else':
  return [
    { 
      id: 'variables', 
      label: 'Output Variables', 
      type: 'object' 
    }
  ];
      case 'time':
        return [
          { id: 'adjustedPrice', label: 'Time-Adjusted Price', type: 'number' },
          { id: 'factor', label: 'Time Factor', type: 'number' }
        ];
      default:
        return [];
    }
  }, []);




  // Helper function for available input values
  const getAvailableInputValues = useCallback((toolId) => {
    if (!toolId) return [];
    
    const availableValues = [];
    
    try {
      // Find all incoming connections to this tool
      const incomingConnections = connections.filter(conn => 
        conn && conn.to && conn.to.toolId === toolId
      );
      
      incomingConnections.forEach(connection => {
        if (!connection.from || !connection.from.toolId) return;
        
        const sourceToolId = connection.from.toolId;
        const sourceOutputId = connection.from.outputId;
        
        // Get the actual output data from the source tool
        const sourceOutputs = toolOutputs[sourceToolId];
        if (!sourceOutputs) return;
        
        const sourceTool = canvasTools.find(t => t && t.id === sourceToolId);
        if (!sourceTool) return;
        
        if (sourceTool.type === 'inputs') {
          // Handle inputs tool - get individual variables or all variables
          if (sourceTool.config.outputFormat === 'individual') {
            // Individual outputs - get specific variable
            const variable = sourceTool.config.variables?.find(v => v.name === sourceOutputId);
            if (variable && sourceOutputs[variable.name] !== undefined) {
              availableValues.push({
                id: variable.id,
                name: variable.name,
                label: variable.label,
                type: variable.type,
                value: sourceOutputs[variable.name],
                sourceToolId: sourceToolId
              });
            }
          } else {
            // Object output - get all variables
            if (sourceOutputs.variables) {
              Object.entries(sourceOutputs.variables).forEach(([key, value]) => {
                availableValues.push({
                  id: `${sourceToolId}-${key}`,
                  name: key,
                  label: key,
                  type: typeof value === 'number' ? 'number' : 'text',
                  value: value,
                  sourceToolId: sourceToolId
                });
              });
            }
          }
        }
        else if (sourceTool.type === 'if-else') {
  // Handle if-else tool - get variables from the 'variables' output
  if (sourceOutputs.variables) {
    Object.entries(sourceOutputs.variables).forEach(([key, value]) => {
      availableValues.push({
        id: `${sourceToolId}-${key}`,
        name: key,
        label: key,
        type: typeof value === 'number' ? 'number' : 'text',
        value: value,
        sourceToolId: sourceToolId
      });
    });
  }
}
 else {
          // Handle other tool types
          if (sourceOutputs[sourceOutputId] !== undefined) {
            availableValues.push({
              id: `${sourceToolId}-${sourceOutputId}`,
              name: sourceOutputId,
              label: sourceOutputId,
              type: typeof sourceOutputs[sourceOutputId] === 'number' ? 'number' : 'text',
              value: sourceOutputs[sourceOutputId],
              sourceToolId: sourceToolId
            });
          }
        }
      });
    } catch (error) {
      console.warn('Error getting available input values:', error);
    }
    
    return availableValues;
  }, [connections, toolOutputs, canvasTools]);

  // Helper function to parse values
  const parseValue = (value, type) => {
    if (value === null || value === undefined || value === '') return null;
    
    switch (type) {
      case 'number':
        const num = parseFloat(value);
        return isNaN(num) ? 0 : num;
      case 'boolean':
        return value === 'true' || value === true || value === 1;
      case 'date':
        return new Date(value);
      default:
        return String(value);
    }
  };

  // FIXED: Execute tool and propagate outputs with automatic data flow
  const executeToolAndPropagate = useCallback((toolId, toolConfig) => {
  const tool = canvasTools.find(t => t.id === toolId);
  if (!tool) return;

  const inputs = toolInputs[toolId] || {};
  console.log('Executing tool with inputs:', { toolId, toolType: tool.type, inputs });
  
  const outputs = executeTool({ ...tool, config: toolConfig }, inputs);
  console.log('Tool execution outputs:', { toolId, outputs });
  
  if (outputs.error) {
    console.error(`Execution failed for ${toolId}:`, outputs.error);
    return;
  }

  setToolOutputs(prev => ({
    ...prev,
    [toolId]: outputs
  }));

  setCanvasTools(prev => 
    prev.map(t => t.id === toolId ? { 
      ...t, 
      config: { ...toolConfig, hasExecuted: true },
      outputs: getToolOutputs(t.type, toolConfig)
    } : t)
  );

  // برای ابزار if-else، باید متغیرهای تغییر یافته رو به ابزارهای منبع هم برگردونیم
  // برای ابزار if-else، باید متغیرهای تغییر یافته رو به ابزارهای منبع هم برگردونیم
if (tool.type === 'if-else' && outputs && outputs.variables) {
  const resultsData = outputs.variables; // حالا outputs.variables شامل متغیرهاست
  
  // پیدا کردن ابزارهایی که به این if-else متصل هستن
  const incomingConnections = connections.filter(conn => conn.to.toolId === toolId);
  
  incomingConnections.forEach(conn => {
    const sourceToolId = conn.from.toolId;
    const sourceTool = canvasTools.find(t => t.id === sourceToolId);
    
    if (sourceTool && sourceTool.type === 'inputs') {
      // به‌روزرسانی مقادیر در ابزار inputs
      const updatedConfig = { ...sourceTool.config };
      
      if (updatedConfig.variables) {
        updatedConfig.variables = updatedConfig.variables.map(variable => {
          if (resultsData[variable.name] !== undefined) {
            return {
              ...variable,
              value: String(resultsData[variable.name])
            };
          }
          return variable;
        });
      }
        
        // به‌روزرسانی tool outputs برای ابزار inputs
        setToolOutputs(prev => ({
          ...prev,
          [sourceToolId]: executeTool({ ...sourceTool, config: updatedConfig }, {})
        }));
        
        // به‌روزرسانی config ابزار inputs
        setCanvasTools(prev => 
          prev.map(t => t.id === sourceToolId ? { 
            ...t, 
            config: updatedConfig
          } : t)
        );
      }
    });
  }

  // ادامه propagation به ابزارهای بعدی
const outgoingConnections = connections.filter(conn => conn.from.toolId === toolId);

if (outgoingConnections.length > 0) {
  const targetUpdates = {};
  
  outgoingConnections.forEach(connection => {
  const targetToolId = connection.to.toolId;
  const outputPortId = connection.from.outputId;
  const inputPortId = connection.to.inputId;
  const targetTool = canvasTools.find(t => t.id === targetToolId);
  
  console.log('Processing connection:', { 
    from: tool.type, 
    outputPort: outputPortId,
    to: targetTool?.type,
    inputPort: inputPortId,
    outputs: outputs
  });
  
  // Handle outputs based on the tool type
  if (tool.type === 'inputs') {
    // For inputs tool, pass the variables properly
    if (!targetUpdates[targetToolId]) {
      targetUpdates[targetToolId] = {};
    }
    
    if (outputPortId === 'variables' && outputs.variables) {
      // Pass the entire variables object
      targetUpdates[targetToolId][inputPortId] = outputs.variables;
    } else if (outputs[outputPortId] !== undefined) {
      // Individual variable output
      targetUpdates[targetToolId][inputPortId] = outputs[outputPortId];
    }
  } 
  else if (tool.type === 'if-else' && outputPortId === 'variables') {
    if (!targetUpdates[targetToolId]) {
      targetUpdates[targetToolId] = {};
    }
    
    const resultsData = outputs.variables || outputs;
    targetUpdates[targetToolId][inputPortId] = resultsData;
  } 
  else if (outputs[outputPortId] !== undefined) {
    if (!targetUpdates[targetToolId]) {
      targetUpdates[targetToolId] = {};
    }
    targetUpdates[targetToolId][inputPortId] = outputs[outputPortId];
  }
});
  
  // بقیه کد مثل قبل...

    setToolInputs(prev => {
      const newInputs = { ...prev };
      Object.entries(targetUpdates).forEach(([targetToolId, updates]) => {
        newInputs[targetToolId] = {
          ...newInputs[targetToolId],
          ...updates
        };
      });
      return newInputs;
    });

    setTimeout(() => {
      Object.keys(targetUpdates).forEach(targetToolId => {
        const targetTool = canvasTools.find(t => t.id === targetToolId);
        if (targetTool) {
          executeToolAndPropagate(targetToolId, targetTool.config);
        }
      });
    }, 10);
  }
}, [canvasTools, toolInputs, connections, getToolOutputs, executeTool]);


  // Drag handlers
  const handleDragStart = useCallback((event) => {
    setActiveId(event.active.id);
    setDropPreview(null);
  }, []);

  const handleDragMove = useCallback((event) => {
    const { delta } = event;
    
    if (!canvasRef.current || !activeId) return;

    const canvasRect = canvasRef.current.getBoundingClientRect();
    const toolType = event.active.data.current?.toolType;
    
    if (toolType) {
      const mouseX = event.activatorEvent.clientX + delta.x;
      const mouseY = event.activatorEvent.clientY + delta.y;
      
      const dropX = mouseX - canvasRect.left - 100;
      const dropY = mouseY - canvasRect.top - 75;
      
      const previewPosition = {
        x: Math.max(10, Math.min(dropX, canvasRect.width - 210)),
        y: Math.max(10, Math.min(dropY, canvasRect.height - 160))
      };
      
      setDropPreview({
        type: toolType,
        position: previewPosition
      });
    }
  }, [activeId]);

  const handleDragEnd = useCallback((event) => {
    const { active, over, delta } = event;
    
    setActiveId(null);
    setDropPreview(null);

    if (!over) return;

    const canvasElement = canvasRef.current;
    if (!canvasElement) return;

    const canvasRect = canvasElement.getBoundingClientRect();

    if (over.id === 'canvas') {
      const toolType = active.data.current?.toolType;
      
      if (toolType) {
        const mouseX = event.activatorEvent.clientX + delta.x;
        const mouseY = event.activatorEvent.clientY + delta.y;
        
        const dropX = mouseX - canvasRect.left - 100;
        const dropY = mouseY - canvasRect.top - 75;

        const position = {
          x: Math.max(10, Math.min(dropX, canvasRect.width - 210)),
          y: Math.max(10, Math.min(dropY, canvasRect.height - 160))
        };
        
        const defaultConfig = getDefaultConfig(toolType);
        const newTool = {
          id: generateToolId(),
          type: toolType,
          position: position,
          config: defaultConfig,
          inputs: getToolInputs(toolType),
          outputs: getToolOutputs(toolType, defaultConfig)
        };

        setCanvasTools(prev => [...prev, newTool]);
      } else {
        // Move existing tool
        const toolId = active.id;
        const existingTool = canvasTools.find(t => t.id === toolId);
        
        if (existingTool && delta) {
          const newPosition = {
            x: Math.max(10, Math.min(existingTool.position.x + delta.x, canvasRect.width - 210)),
            y: Math.max(10, Math.min(existingTool.position.y + delta.y, canvasRect.height - 160))
          };
          
          setCanvasTools(prev => 
            prev.map(tool => 
              tool.id === toolId 
                ? { ...tool, position: newPosition }
                : tool
            )
          );
        }
      }
    }
  }, [canvasTools, getDefaultConfig, getToolInputs, getToolOutputs]);

  // Tool configuration handlers
  const handleToolConfigure = useCallback((tool) => {
    setConfigModal({ isOpen: true, tool: tool });
  }, []);

  const handleSaveToolConfig = useCallback((toolId, newConfig, isManualSave = false) => {
  // First, update the tool configuration
  setCanvasTools(prev => 
    prev.map(t => t.id === toolId ? { 
      ...t, 
      config: newConfig 
    } : t)
  );
  
  setConfigModal({ isOpen: false, tool: null });
  
  // For if-else tool, wait for inputs before executing
  if (isManualSave) {
    const tool = canvasTools.find(t => t.id === toolId);
    if (tool && tool.type === 'if-else') {
      // Check if there are incoming connections
      const hasIncomingConnections = connections.some(conn => conn.to.toolId === toolId);
      
      if (hasIncomingConnections) {
        // Find and execute all source tools first
        const incomingConnections = connections.filter(conn => conn.to.toolId === toolId);
        
        // Execute source tools to generate data
        incomingConnections.forEach(conn => {
          const sourceTool = canvasTools.find(t => t.id === conn.from.toolId);
          if (sourceTool) {
            executeToolAndPropagate(sourceTool.id, sourceTool.config);
          }
        });
        
        // Wait a bit for data to propagate, then execute the if-else tool
        setTimeout(() => {
          executeToolAndPropagate(toolId, newConfig);
        }, 100);
      } else {
        // No connections, execute immediately
        executeToolAndPropagate(toolId, newConfig);
      }
    } else {
      // Other tools, execute immediately
      executeToolAndPropagate(toolId, newConfig);
    }
  }
}, [canvasTools, connections, executeToolAndPropagate]);

// Helper to execute all tools in the correct order
const executeAllToolsInOrder = useCallback(() => {
  // First execute all input tools
  const inputTools = canvasTools.filter(t => t.type === 'inputs');
  inputTools.forEach(tool => {
    if (tool.config.hasExecuted) {
      executeToolAndPropagate(tool.id, tool.config);
    }
  });
  
  // Then execute other tools after a delay
  setTimeout(() => {
    const otherTools = canvasTools.filter(t => t.type !== 'inputs');
    otherTools.forEach(tool => {
      if (tool.config.hasExecuted) {
        executeToolAndPropagate(tool.id, tool.config);
      }
    });
  }, 50);
}, [canvasTools, executeToolAndPropagate]);

  const handleCloseConfigModal = useCallback(() => {
    setConfigModal({ isOpen: false, tool: null });
  }, []);

  // Connection handlers
  const handleStartConnection = useCallback((toolId, outputId, position) => {
    setConnectingState({
      from: { toolId, outputId },
      startPosition: position
    });
  }, []);

  // FIXED: Handle connection completion with immediate data flow
  const handleCompleteConnection = useCallback((toolId, inputId) => {
    if (connectingState && connectingState.from.toolId !== toolId) {
      const newConnection = {
        id: `conn_${Date.now()}`,
        from: { toolId: connectingState.from.toolId, outputId: connectingState.from.outputId },
        to: { toolId: toolId, inputId: inputId }
      };
      
      setConnections(prev => [...prev, newConnection]);
      
      // FIXED: Immediately execute the source tool to generate data for the new connection
      const sourceTool = canvasTools.find(t => t.id === connectingState.from.toolId);
      if (sourceTool) {
        // Small delay to ensure connection state is updated
        setTimeout(() => {
          executeToolAndPropagate(sourceTool.id, sourceTool.config);
        }, 10);
      }
    }
    setConnectingState(null);
  }, [connectingState, canvasTools, executeToolAndPropagate]);

  const handleCancelConnection = useCallback(() => {
    setConnectingState(null);
  }, []);

  // Deletion handlers
  const handleDeleteTool = useCallback((toolId) => {
    if (window.confirm('Are you sure you want to delete this tool?')) {
      setCanvasTools(prev => prev.filter(tool => tool.id !== toolId));
      setConnections(prev => 
        prev.filter(conn => 
          conn.from.toolId !== toolId && conn.to.toolId !== toolId
        )
      );
      setToolOutputs(prev => {
        const newOutputs = { ...prev };
        delete newOutputs[toolId];
        return newOutputs;
      });
      setToolInputs(prev => {
        const newInputs = { ...prev };
        delete newInputs[toolId];
        return newInputs;
      });
      if (selectedTool?.id === toolId) {
        setSelectedTool(null);
      }
    }
  }, [selectedTool]);

  const handleDeleteConnection = useCallback((connectionId) => {
    if (window.confirm('Are you sure you want to delete this connection?')) {
      setConnections(prev => prev.filter(conn => conn.id !== connectionId));
    }
  }, []);

  // Save plan handlers
  const handleOpenSaveModal = useCallback(() => {
    if (canvasTools.length === 0) {
      alert('Please add some tools before saving the plan.');
      return;
    }
    setSaveModal({ isOpen: true });
  }, [canvasTools.length]);

  const handleSavePlan = useCallback((planData) => {
    const plan = {
      id: `plan_${Date.now()}`,
      name: planData.name,
      category: planData.category,
      description: planData.description,
      tools: canvasTools,
      connections: connections,
      toolOutputs: toolOutputs,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Save to localStorage
    const savedPlans = JSON.parse(localStorage.getItem('pricingPlans') || '[]');
    savedPlans.push(plan);
    localStorage.setItem('pricingPlans', JSON.stringify(savedPlans));

    // Save categories
    const savedCategories = JSON.parse(localStorage.getItem('planCategories') || '[]');
    if (planData.category && !savedCategories.includes(planData.category)) {
      savedCategories.push(planData.category);
      localStorage.setItem('planCategories', JSON.stringify(savedCategories));
    }

    setSaveModal({ isOpen: false });
    
    // Redirect to plans list
    window.location.href = '/plans';
  }, [canvasTools, connections, toolOutputs]);

  const handleCloseSaveModal = useCallback(() => {
    setSaveModal({ isOpen: false });
  }, []);

  const handleClearCanvas = useCallback(() => {
    if (window.confirm('Are you sure you want to clear the canvas?')) {
      setCanvasTools([]);
      setConnections([]);
      setSelectedTool(null);
      setConnectingState(null);
      setToolOutputs({});
      setToolInputs({});
    }
  }, []);

  // Get tool icon helper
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
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragMove={handleDragMove}
      onDragEnd={handleDragEnd}
    >
      <div className="plan-builder">
        <div className="builder-header">
          <div className="builder-title">
            <h2>Pricing Plan Builder</h2>
            <span className="tool-count">{canvasTools.length} tools • {connections.length} connections</span>
          </div>
          <div className="header-actions">
            <button className="btn btn-secondary" onClick={handleClearCanvas}>
              🗑️ Clear Canvas
            </button>
            <button className="btn btn-info" onClick={() => window.location.href = '/plans'}>
              📋 View Plans
            </button>
            <button className="btn btn-primary" onClick={handleOpenSaveModal}>
              💾 Save Plan
            </button>
          </div>
        </div>

        <div className="builder-content">
          <Toolbox />
          
          <div className="main-workspace">
            <Canvas
              ref={canvasRef}
              tools={canvasTools}
              connections={connections}
              selectedTool={selectedTool}
              connectingState={connectingState}
              dropPreview={dropPreview}
              toolOutputs={toolOutputs}
              toolInputs={toolInputs}
              onToolSelect={setSelectedTool}
              onToolConfigure={handleToolConfigure}
              onDeleteTool={handleDeleteTool}
              onDeleteConnection={handleDeleteConnection}
              onStartConnection={handleStartConnection}
              onCompleteConnection={handleCompleteConnection}
              onCancelConnection={handleCancelConnection}
            />
            
            <PlanMetadata
              toolCount={canvasTools.length}
              connectionCount={connections.length}
            />
          </div>
        </div>

        {/* Drag Overlay */}
        <DragOverlay>
          {activeId && activeId.startsWith('toolbox-') ? (
            <div className="drag-overlay-tool">
              <div className="tool-preview-overlay">
                <span className="tool-icon-large">
                  {getToolIcon(activeId.replace('toolbox-', ''))}
                </span>
                <span className="tool-name">
                  {activeId.replace('toolbox-', '').charAt(0).toUpperCase() + 
                   activeId.replace('toolbox-', '').slice(1)}
                </span>
              </div>
            </div>
          ) : null}
        </DragOverlay>

        <ToolConfigModal
          tool={configModal.tool}
          isOpen={configModal.isOpen}
          onClose={handleCloseConfigModal}
          onSave={handleSaveToolConfig}
          getAvailableInputValues={getAvailableInputValues}
          toolInputs={configModal.tool ? toolInputs[configModal.tool.id] : {}}
        />

        <SavePlanModal
          isOpen={saveModal.isOpen}
          onClose={handleCloseSaveModal}
          onSave={handleSavePlan}
        />
      </div>
    </DndContext>
  );
};

export default DragDropPlanBuilder;
