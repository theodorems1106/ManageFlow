import React from 'react';
import { Search, X } from 'lucide-react';
import './SearchFilter.css';

const SearchFilter = ({
    searchQuery,
    onSearchChange,
    statusFilter,
    onStatusChange,
    customerFilter,
    onCustomerChange,
    dateFromFilter,
    onDateFromChange,
    dateToFilter,
    onDateToChange,
    sortOption,
    onSortChange,
    customers = [],
    showCustomerFilter = true,
    showDateFilter = true
}) => {
    const handleClearSearch = () => {
        onSearchChange('');
    };

    return (
        <div className="search-filter-container">
            <div className="search-bar-wrapper">
                <Search size={20} className="search-icon" />
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search by name, ID, or customer..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                />
                {searchQuery && (
                    <button
                        className="clear-search-btn"
                        onClick={handleClearSearch}
                        title="Clear search"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>

            <div className="filters-grid">
                <div className="filter-group">
                    <label className="filter-label">Status</label>
                    <select
                        className="filter-select"
                        value={statusFilter}
                        onChange={(e) => onStatusChange(e.target.value)}
                    >
                        <option value="All">All</option>
                        <option value="OK">OK</option>
                        <option value="Issue">Issue</option>
                    </select>
                </div>

                {showCustomerFilter && customers.length > 0 && (
                    <div className="filter-group">
                        <label className="filter-label">Customer</label>
                        <select
                            className="filter-select"
                            value={customerFilter}
                            onChange={(e) => onCustomerChange(e.target.value)}
                        >
                            <option value="All">All Customers</option>
                            {customers.map(customer => (
                                <option key={customer} value={customer}>{customer}</option>
                            ))}
                        </select>
                    </div>
                )}

                {showDateFilter && (
                    <>
                        <div className="filter-group">
                            <label className="filter-label">Due From</label>
                            <input
                                type="date"
                                className="filter-input"
                                value={dateFromFilter}
                                onChange={(e) => onDateFromChange(e.target.value)}
                            />
                        </div>

                        <div className="filter-group">
                            <label className="filter-label">Due To</label>
                            <input
                                type="date"
                                className="filter-input"
                                value={dateToFilter}
                                onChange={(e) => onDateToChange(e.target.value)}
                            />
                        </div>
                    </>
                )}

                <div className="filter-group">
                    <label className="filter-label">Sort By</label>
                    <select
                        className="filter-select"
                        value={sortOption}
                        onChange={(e) => onSortChange(e.target.value)}
                    >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="dueSoon">Due Date (Soonest)</option>
                        <option value="dueLate">Due Date (Latest)</option>
                    </select>
                </div>
            </div>
        </div>
    );
};

export default SearchFilter;
