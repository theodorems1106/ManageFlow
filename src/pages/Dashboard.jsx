import React, { useState, useMemo } from 'react';
import { useAssets } from '../context/AssetContext';
import { TEAMS, CUSTOMERS } from '../data/mockData';
import { AlertTriangle, CheckCircle, Package } from 'lucide-react';
import Modal from '../components/Modal';
import SearchFilter from '../components/SearchFilter';
import './Dashboard.css';

const Dashboard = () => {
    const { assets, manifests, resolveIssue } = useAssets();

    // Modal State
    const [isResolveModalOpen, setResolveModalOpen] = useState(false);
    const [resolveAssetId, setResolveAssetId] = useState(null);
    const [resolveNote, setResolveNote] = useState('');

    // Search & Filter State
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [customerFilter, setCustomerFilter] = useState('All');
    const [dateFromFilter, setDateFromFilter] = useState('');
    const [dateToFilter, setDateToFilter] = useState('');
    const [sortOption, setSortOption] = useState('newest');

    const stats = TEAMS.map(stage => ({
        stage,
        count: assets.filter(a => a.stage === stage).length
    }));

    // Filter and sort assets
    const filteredAssets = useMemo(() => {
        let filtered = [...assets];

        // Apply search query
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(a =>
                (a.name && a.name.toLowerCase().includes(query)) ||
                (a.id && a.id.toLowerCase().includes(query)) ||
                (a.customer && a.customer.toLowerCase().includes(query))
            );
        }

        // Apply status filter
        if (statusFilter !== 'All') {
            filtered = filtered.filter(a => a.status === statusFilter);
        }

        // Apply customer filter
        if (customerFilter !== 'All') {
            filtered = filtered.filter(a => a.customer === customerFilter);
        }

        // Apply date range filter
        if (dateFromFilter) {
            filtered = filtered.filter(a => {
                if (!a.finishDate) return false;
                return new Date(a.finishDate) >= new Date(dateFromFilter);
            });
        }
        if (dateToFilter) {
            filtered = filtered.filter(a => {
                if (!a.finishDate) return false;
                return new Date(a.finishDate) <= new Date(dateToFilter);
            });
        }

        // Apply sorting
        filtered.sort((a, b) => {
            switch (sortOption) {
                case 'newest':
                    return (b.id || '').localeCompare(a.id || '');
                case 'oldest':
                    return (a.id || '').localeCompare(b.id || '');
                case 'dueSoon':
                    if (!a.finishDate) return 1;
                    if (!b.finishDate) return -1;
                    return new Date(a.finishDate) - new Date(b.finishDate);
                case 'dueLate':
                    if (!a.finishDate) return 1;
                    if (!b.finishDate) return -1;
                    return new Date(b.finishDate) - new Date(a.finishDate);
                default:
                    return 0;
            }
        });

        return filtered;
    }, [assets, searchQuery, statusFilter, customerFilter, dateFromFilter, dateToFilter, sortOption]);

    const flaggedAssets = filteredAssets.filter(a => a.status === 'Issue');

    const openResolveModal = (id) => {
        setResolveAssetId(id);
        setResolveNote('');
        setResolveModalOpen(true);
    };

    const confirmResolve = () => {
        if (resolveAssetId && resolveNote.trim()) {
            resolveIssue(resolveAssetId, resolveNote);
            setResolveModalOpen(false);
            setResolveAssetId(null);
        }
    };

    return (
        <div className="dashboard">
            {/* Resolve Issue Modal */}
            <Modal
                isOpen={isResolveModalOpen}
                onClose={() => setResolveModalOpen(false)}
                title="Resolve Issue"
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setResolveModalOpen(false)}>Cancel</button>
                        <button className="btn btn-primary" onClick={confirmResolve} disabled={!resolveNote.trim()}>Mark Resolved</button>
                    </>
                }
            >
                <div className="form-group">
                    <label>Resolution Action / Note:</label>
                    <textarea
                        className="form-input"
                        rows="4"
                        value={resolveNote}
                        onChange={(e) => setResolveNote(e.target.value)}
                        placeholder="Describe how the issue was resolved..."
                        autoFocus
                    />
                </div>
            </Modal>

            <h1 className="page-title">Manager Dashboard</h1>

            <SearchFilter
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                customerFilter={customerFilter}
                onCustomerChange={setCustomerFilter}
                dateFromFilter={dateFromFilter}
                onDateFromChange={setDateFromFilter}
                dateToFilter={dateToFilter}
                onDateToChange={setDateToFilter}
                sortOption={sortOption}
                onSortChange={setSortOption}
                customers={CUSTOMERS}
            />

            <div className="stats-grid">
                {stats.map(stat => (
                    <div key={stat.stage} className="stat-card">
                        <div className="stat-label">{stat.stage}</div>
                        <div className="stat-value">{stat.count}</div>
                    </div>
                ))}
            </div>

            <div className="dashboard-section">
                <h2 className="section-title">
                    <AlertTriangle size={24} className="text-warning" />
                    Problem Resolution Log
                </h2>

                {flaggedAssets.length === 0 ? (
                    <div className="empty-state">
                        <CheckCircle size={48} className="text-success" />
                        <p>All clear! No issues reported.</p>
                    </div>
                ) : (
                    <div className="issues-list">
                        {flaggedAssets.map(asset => (
                            <div key={asset.id} className="issue-card">
                                <div className="issue-header">
                                    <span className="asset-name">{asset.name}</span>
                                    <span className="asset-stage">{asset.stage}</span>
                                </div>
                                <div className="issue-details">
                                    {asset.issues.map((i, idx) => (
                                        <div key={idx} className="issue-text">{i.text}</div>
                                    ))}
                                </div>
                                <button
                                    className="btn btn-primary"
                                    style={{ fontSize: '0.875rem' }}
                                    onClick={() => openResolveModal(asset.id)}
                                >
                                    Resolve
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="dashboard-section">
                <h2 className="section-title">
                    <Package size={24} className="text-primary" />
                    Recent Shipments
                </h2>

                {!manifests || manifests.length === 0 ? (
                    <div className="empty-state">
                        <Package size={48} className="text-muted" />
                        <p>No shipments created yet.</p>
                    </div>
                ) : (
                    <div className="shipments-list">
                        {manifests.slice(0, 10).map(manifest => {
                            const manifestAssets = assets.filter(a => manifest.assetIds.includes(a.id));
                            return (
                                <div key={manifest.id} className="shipment-card">
                                    <div className="shipment-header">
                                        <span className="manifest-id">{manifest.id}</span>
                                        <span className="manifest-date">{new Date(manifest.date).toLocaleDateString()}</span>
                                    </div>
                                    <div className="shipment-details">
                                        <div className="shipment-meta">
                                            <span><strong>Items:</strong> {manifest.assetIds.length}</span>
                                            <span><strong>By:</strong> {manifest.creator}</span>
                                        </div>
                                        {manifestAssets.length > 0 && (
                                            <div className="shipment-assets">
                                                {manifestAssets.slice(0, 3).map(a => (
                                                    <span key={a.id} className="asset-tag">{a.name}</span>
                                                ))}
                                                {manifestAssets.length > 3 && (
                                                    <span className="asset-tag">+{manifestAssets.length - 3} more</span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
