import React, { useState, useEffect } from 'react';

const SavePlanModal = ({ isOpen, onClose, onSave }) => {
  const [planName, setPlanName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [description, setDescription] = useState('');
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [existingCategories, setExistingCategories] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      // Load existing categories
      const savedCategories = JSON.parse(localStorage.getItem('planCategories') || '[]');
      setExistingCategories(savedCategories);
      
      // Reset form
      setPlanName('');
      setSelectedCategory('');
      setNewCategory('');
      setDescription('');
      setIsCreatingCategory(false);
      setErrors({});
    }
  }, [isOpen]);

  const validateForm = () => {
    const newErrors = {};

    if (!planName.trim()) {
      newErrors.planName = 'Plan name is required';
    }

    if (!selectedCategory && !newCategory.trim()) {
      newErrors.category = 'Please select a category or create a new one';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) {
      return;
    }

    const categoryToUse = isCreatingCategory ? newCategory.trim() : selectedCategory;

    const planData = {
      name: planName.trim(),
      category: categoryToUse,
      description: description.trim()
    };

    onSave(planData);
  };

  const handleCreateCategory = () => {
    setIsCreatingCategory(true);
    setSelectedCategory('');
  };

  const handleUseExistingCategory = () => {
    setIsCreatingCategory(false);
    setNewCategory('');
  };

  const getDefaultCategories = () => {
    return [
      'Basic Pricing',
      'Dynamic Pricing', 
      'Subscription Models',
      'Usage-based Pricing',
      'Tiered Pricing',
      'Promotional Pricing',
      'Geographic Pricing',
      'Time-based Pricing'
    ];
  };

  const allCategories = [...new Set([...getDefaultCategories(), ...existingCategories])].sort();

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="save-plan-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>💾 Save Pricing Plan</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        
        <div className="modal-body">
          <div className="form-section">
            <div className="form-group">
              <label htmlFor="planName">Plan Name *</label>
              <input
                type="text"
                id="planName"
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                className={`form-input ${errors.planName ? 'error' : ''}`}
                placeholder="Enter a descriptive name for your plan"
                maxLength={100}
              />
              {errors.planName && <span className="error-message">{errors.planName}</span>}
            </div>

            <div className="form-group">
              <label>Category *</label>
              <div className="category-selection">
                <div className="category-options">
                  <button
                    type="button"
                    className={`category-option ${!isCreatingCategory ? 'active' : ''}`}
                    onClick={handleUseExistingCategory}
                  >
                    📋 Select Existing
                  </button>
                  <button
                    type="button"
                    className={`category-option ${isCreatingCategory ? 'active' : ''}`}
                    onClick={handleCreateCategory}
                  >
                    ➕ Create New
                  </button>
                </div>

                {!isCreatingCategory ? (
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className={`form-select ${errors.category ? 'error' : ''}`}
                  >
                    <option value="">Choose a category...</option>
                    {allCategories.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className={`form-input ${errors.category ? 'error' : ''}`}
                    placeholder="Enter new category name"
                    maxLength={50}
                  />
                )}
                {errors.category && <span className="error-message">{errors.category}</span>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">Description (Optional)</label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="form-textarea"
                placeholder="Add a brief description of this pricing plan..."
                rows="3"
                maxLength={500}
              />
              <small className="char-counter">{description.length}/500 characters</small>
            </div>
          </div>

          <div className="plan-summary">
            <h4>📊 Plan Summary</h4>
            <div className="summary-grid">
              <div className="summary-item">
                <span className="summary-label">Tools:</span>
                <span className="summary-value">Will be determined from canvas</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Connections:</span>
                <span className="summary-value">Will be determined from canvas</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Created:</span>
                <span className="summary-value">{new Date().toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button 
            className="btn btn-primary" 
            onClick={handleSave}
            disabled={!planName.trim()}
          >
            💾 Save Plan
          </button>
        </div>
      </div>
    </div>
  );
};

export default SavePlanModal;
