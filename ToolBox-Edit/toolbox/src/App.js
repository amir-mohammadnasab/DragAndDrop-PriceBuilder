import React from 'react';
import DragDropPlanBuilder from './components/DragDropPlanBuilder';
import PlansList from './components/PlansList';
import './styles/DragDropPlanBuilder.css';

function App() {
  // Simple routing based on pathname
  const currentPath = window.location.pathname;

  if (currentPath === '/plans') {
    return <PlansList />;
  }

  return (
    <div className="App">
      <header className="app-header">
        <h1>🧩 Drag & Drop Plan Builder</h1>
        <p>Create pricing plans by dragging and connecting tools</p>
      </header>
      <DragDropPlanBuilder />
    </div>
  );
}

export default App;
