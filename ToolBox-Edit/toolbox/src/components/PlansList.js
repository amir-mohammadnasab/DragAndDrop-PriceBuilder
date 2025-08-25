import React, { useState, useEffect } from 'react';

const PlansList = () => {
  const [plans, setPlans] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('updated');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = () => {
    try {
      const savedPlans = JSON.parse(localStorage.getItem('pricingPlans') || '[]');
      const savedCategories = JSON.parse(localStorage.getItem('planCategories') || '[]');
      
      setPlans(savedPlans);
      setCategories(savedCategories);
      setLoading(false);
    } catch (error) {
      console.error('Error loading plans:', error);
      setLoading(false);
    }
  };

  const filteredPlans = plans.filter(plan => {
    const matchesCategory = !selectedCategory || plan.category === selectedCategory;
    const matchesSearch = !searchQuery || 
      plan.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plan.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesCategory && matchesSearch;
  });

  const sortedPlans = filteredPlans.sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'category':
        return a.category.localeCompare(b.category);
      case 'created':
        return new Date(b.createdAt) - new Date(a.createdAt);
      case 'updated':
      default:
        return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
    }
  });

  const handleDeletePlan = (planId) => {
    if (window.confirm('Are you sure you want to delete this plan? This action cannot be undone.')) {
      const updatedPlans = plans.filter(plan => plan.id !== planId);
      setPlans(updatedPlans);
      localStorage.setItem('pricingPlans', JSON.stringify(updatedPlans));
    }
  };

  const handleDuplicatePlan = (plan) => {
    const duplicatedPlan = {
      ...plan,
      id: `plan_${Date.now()}`,
      name: `${plan.name} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const updatedPlans = [...plans, duplicatedPlan];
    setPlans(updatedPlans);
    localStorage.setItem('pricingPlans', JSON.stringify(updatedPlans));
  };

  const getCategoryIcon = (category) => {
    const categoryIcons = {
      'Basic Pricing': '💰',
      'Dynamic Pricing': '📈',
      'Subscription Models': '🔄',
      'Usage-based Pricing': '📊',
      'Tiered Pricing': '🏆',
      'Promotional Pricing': '🎯',
      'Geographic Pricing': '🌍',
      'Time-based Pricing': '⏰'
    };
    
    return categoryIcons[category] || '📋';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="plans-list-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading your pricing plans...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="plans-list-container">
      <div className="plans-header">
        <div className="header-title">
          <h1>📋 Saved Pricing Plans</h1>
          <p>Manage and organize your pricing strategies</p>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-primary"
            onClick={() => window.location.href = '/'}
          >
            ➕ Create New Plan
          </button>
        </div>
      </div>

      <div className="plans-filters">
        <div className="filters-row">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search plans..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            <span className="search-icon">🔍</span>
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="filter-select"
          >
            <option value="">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>
                {getCategoryIcon(category)} {category}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            <option value="updated">Sort by Updated</option>
            <option value="created">Sort by Created</option>
            <option value="name">Sort by Name</option>
            <option value="category">Sort by Category</option>
          </select>
        </div>

        <div className="results-info">
          Showing {sortedPlans.length} of {plans.length} plans
        </div>
      </div>

      {sortedPlans.length === 0 ? (
        <div className="empty-state">
          {plans.length === 0 ? (
            <>
              <div className="empty-icon">📊</div>
              <h3>No Pricing Plans Yet</h3>
              <p>Create your first pricing plan to get started</p>
              <button 
                className="btn btn-primary"
                onClick={() => window.location.href = '/'}
              >
                Create Your First Plan
              </button>
            </>
          ) : (
            <>
              <div className="empty-icon">🔍</div>
              <h3>No Plans Found</h3>
              <p>Try adjusting your search or filter criteria</p>
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('');
                }}
              >
                Clear Filters
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="plans-grid">
          {sortedPlans.map(plan => (
            <div key={plan.id} className="plan-card">
              <div className="plan-header">
                <div className="plan-category">
                  <span className="category-icon">{getCategoryIcon(plan.category)}</span>
                  <span className="category-name">{plan.category}</span>
                </div>
                <div className="plan-actions">
                  <button
                    className="action-btn"
                    onClick={() => handleDuplicatePlan(plan)}
                    title="Duplicate plan"
                  >
                    📄
                  </button>
                  <button
                    className="action-btn delete"
                    onClick={() => handleDeletePlan(plan.id)}
                    title="Delete plan"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              <div className="plan-content">
                <h3 className="plan-name">{plan.name}</h3>
                {plan.description && (
                  <p className="plan-description">{plan.description}</p>
                )}

                <div className="plan-stats">
                  <div className="stat">
                    <span className="stat-label">Tools:</span>
                    <span className="stat-value">{plan.tools?.length || 0}</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Connections:</span>
                    <span className="stat-value">{plan.connections?.length || 0}</span>
                  </div>
                </div>

                <div className="plan-dates">
                  <div className="date-info">
                    <span className="date-label">Created:</span>
                    <span className="date-value">{formatDate(plan.createdAt)}</span>
                  </div>
                  {plan.updatedAt && plan.updatedAt !== plan.createdAt && (
                    <div className="date-info">
                      <span className="date-label">Updated:</span>
                      <span className="date-value">{formatDate(plan.updatedAt)}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="plan-footer">
                <button 
                  className="btn btn-primary btn-open"
                  onClick={() => {
                    // In a real app, you'd navigate to the plan editor with the plan data
                    console.log('Opening plan:', plan);
                    alert('Plan opening functionality would be implemented here');
                  }}
                >
                  📝 Open Plan
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PlansList;
