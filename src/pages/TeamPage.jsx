import React, { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useAssets } from '../context/AssetContext';
import { useAuth } from '../context/AuthContext';
import { TEAMS, CUSTOMERS } from '../data/mockData';
import { AlertTriangle, ArrowRight, Plus, Camera, Edit, Trash2, X, Printer, FileText, CheckSquare } from 'lucide-react';
import Modal from '../components/Modal';
import SearchFilter from '../components/SearchFilter';
import './TeamPage.css';

const TeamPage = () => {
    const { teamName } = useParams();
    const {
        assets,
        manifests,
        updateAssetStage,
        flagIssue,
        addAsset,
        addPhoto,
        deletePhoto,
        updateAssetDate,
        updateIssue,
        createManifest
    } = useAssets();
    const { user } = useAuth();
    const currentUserName = user ? user.name : 'Unknown';

    // Add Asset State
    const [isAddModalOpen, setAddModalOpen] = useState(false);
    const [newItem, setNewItem] = useState({
        name: '',
        customer: CUSTOMERS[0],
        image: null,
        finishDate: ''
    });

    // Modal State
    const [isFlagModalOpen, setFlagModalOpen] = useState(false);
    const [flagAssetId, setFlagAssetId] = useState(null);
    const [flagReason, setFlagReason] = useState('');

    // Photo Modal State
    const [isPhotoModalOpen, setPhotoModalOpen] = useState(false);
    const [photoAssetId, setPhotoAssetId] = useState(null);
    const [newPhotoData, setNewPhotoData] = useState(null);

    // History Modal State
    const [isHistoryModalOpen, setHistoryModalOpen] = useState(false);
    const [historyAssetId, setHistoryAssetId] = useState(null);

    // Edit Modal State
    const [isEditModalOpen, setEditModalOpen] = useState(false);
    const [editAssetId, setEditAssetId] = useState(null);
    const [editDate, setEditDate] = useState('');
    const [editIssues, setEditIssues] = useState([]);
    const [editNewRemark, setEditNewRemark] = useState('');

    // Logistic State
    const [selectedAssets, setSelectedAssets] = useState([]);
    const [viewingManifest, setViewingManifest] = useState(null); // The manifest object being viewed
    const [showManifestList, setShowManifestList] = useState(false);

    // Lightbox State
    const [lightboxImage, setLightboxImage] = useState(null);

    // Search & Filter State
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [customerFilter, setCustomerFilter] = useState('All');
    const [dateFromFilter, setDateFromFilter] = useState('');
    const [dateToFilter, setDateToFilter] = useState('');
    const [sortOption, setSortOption] = useState('newest');

    // Filter assets for this stage, then apply search/filter/sort
    const filteredCurrentAssets = useMemo(() => {
        let filtered = assets.filter(a => a.stage === teamName);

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
    }, [assets, teamName, searchQuery, statusFilter, customerFilter, dateFromFilter, dateToFilter, sortOption]);

    // Helper for history
    const getAssetHistory = (id) => {
        const asset = assets.find(a => a.id === id);
        return asset ? (asset.history || []) : [];
    };

    const openHistoryModal = (id) => {
        setHistoryAssetId(id);
        setHistoryModalOpen(true);
    };

    const openEditModal = (id) => {
        const asset = assets.find(a => a.id === id);
        if (asset) {
            setEditAssetId(id);
            setEditDate(asset.finishDate || '');
            setEditIssues(JSON.parse(JSON.stringify(asset.issues || []))); // Deep copy
            setEditNewRemark('');
            setEditModalOpen(true);
        }
    };

    const handleSaveEdit = () => {
        if (editAssetId) {
            updateAssetDate(editAssetId, editDate);
            // Save modified issues
            editIssues.forEach(issue => {
                const original = assets.find(a => a.id === editAssetId).issues.find(i => i.id === issue.id);
                if (original && original.text !== issue.text) {
                    updateIssue(editAssetId, issue.id, issue.text);
                }
            });
            // Add new remark if present
            if (editNewRemark.trim()) {
                flagIssue(editAssetId, editNewRemark);
            }
            setEditModalOpen(false);
        }
    };

    // Logistic Handlers
    const toggleAssetSelection = (id) => {
        if (selectedAssets.includes(id)) {
            setSelectedAssets(selectedAssets.filter(aid => aid !== id));
        } else {
            setSelectedAssets([...selectedAssets, id]);
        }
    };

    const handleCreateManifest = () => {
        if (selectedAssets.length > 0) {
            const newId = createManifest(selectedAssets);
            const assetIdsCopy = [...selectedAssets];
            setSelectedAssets([]);
            // Find and open the newly created manifest
            setTimeout(() => {
                const created = manifests.find(m => m.id === newId) || {
                    id: newId,
                    assetIds: assetIdsCopy,
                    date: new Date().toISOString(),
                    creator: user ? user.name : 'Logistic Team',
                    status: 'Shipped'
                };
                setViewingManifest(created);
            }, 100);
        }
    };

    const handlePrintManifest = () => {
        window.print();
    };


    const handleDeletePhoto = (assetId, index) => {
        if (window.confirm('Are you sure you want to delete this photo?')) {
            deletePhoto(assetId, index);
        }
    };

    // ... (Navigation Helpers)
    const currentIndex = TEAMS.indexOf(teamName);
    const nextStage = currentIndex < TEAMS.length - 1 ? TEAMS[currentIndex + 1] : null;

    const handleNext = (id) => {
        if (nextStage) {
            updateAssetStage(id, nextStage);
        } else {
            updateAssetStage(id, 'Shipped');
        }
    };

    const openFlagModal = (id) => {
        setFlagAssetId(id);
        setFlagReason('');
        setFlagModalOpen(true);
    };

    const confirmFlag = () => {
        if (flagAssetId && flagReason.trim()) {
            flagIssue(flagAssetId, flagReason);
            setFlagModalOpen(false);
            setFlagAssetId(null);
        }
    };

    const openPhotoModal = (id) => {
        setPhotoAssetId(id);
        setNewPhotoData(null);
        setPhotoModalOpen(true);
    };

    const handlePhotoCapture = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setNewPhotoData(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const confirmAddPhoto = () => {
        if (photoAssetId && newPhotoData) {
            addPhoto(photoAssetId, newPhotoData);
            setPhotoModalOpen(false);
            setPhotoAssetId(null);
            setNewPhotoData(null);
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setNewItem({ ...newItem, image: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleCreate = () => {
        if (newItem.name.trim()) {
            addAsset(newItem);
            setNewItem({
                name: '',
                customer: CUSTOMERS[0],
                image: null,
                finishDate: ''
            });
            setAddModalOpen(false);
        }
    };

    // Render Edit content
    const renderEditContent = () => {
        const asset = assets.find(a => a.id === editAssetId);
        if (!asset) return null;

        const userHasRemarks = editIssues.some(i => i.user === currentUserName);

        return (
            <div className="edit-modal-content">
                <div className="form-group">
                    <label>Expected Finish Date</label>
                    <input
                        type="datetime-local"
                        className="form-input w-full"
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                    />
                </div>

                <div className="form-divider">Photos (Your Uploads)</div>
                <div className="photo-edit-grid">
                    {asset.images && asset.images.map((img, idx) => {
                        const isOwner = img.user === currentUserName;
                        return (
                            <div key={idx} className="photo-edit-item">
                                <img src={img.url} alt="thumbnail" />
                                {isOwner && (
                                    <button
                                        className="delete-photo-btn"
                                        onClick={() => handleDeletePhoto(asset.id, idx)}
                                        title="Delete Photo"
                                    >
                                        <X size={14} />
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className="form-divider">Remarks (Your Issues)</div>
                <div className="remarks-list">
                    {editIssues.map((issue, idx) => {
                        const isOwner = issue.user === currentUserName;
                        return (
                            <div key={issue.id} className="remark-edit-item">
                                <div className="remark-meta">
                                    <span>{new Date(issue.date || Date.now()).toLocaleDateString()}</span>
                                    <span>by {issue.user}</span>
                                </div>
                                <input
                                    type="text"
                                    className="form-input w-full"
                                    value={issue.text}
                                    onChange={(e) => {
                                        const updated = [...editIssues];
                                        updated[idx].text = e.target.value;
                                        setEditIssues(updated);
                                    }}
                                    disabled={!isOwner}
                                />
                            </div>
                        );
                    })}

                    {!userHasRemarks && (
                        <div className="add-remark-section">
                            <div className="remark-meta">Add New Remark:</div>
                            <input
                                type="text"
                                className="form-input w-full"
                                placeholder="Add a new remark..."
                                value={editNewRemark}
                                onChange={(e) => setEditNewRemark(e.target.value)}
                            />
                        </div>
                    )}

                    {editIssues.length === 0 && !editNewRemark && <div className="text-muted">No active issues to edit.</div>}
                </div>
            </div>
        );
    };

    // Render Manifest content for printing/viewing
    const renderManifestView = () => {
        if (!viewingManifest) return null;
        const manifestAssets = assets.filter(a => viewingManifest.assetIds.includes(a.id));

        return (
            <div className="manifest-print-view">
                <div className="manifest-header">
                    <h2>Shipment Manifesto</h2>
                    <div className="manifest-meta">
                        <div><strong>ID:</strong> {viewingManifest.id}</div>
                        <div><strong>Date:</strong> {new Date(viewingManifest.date).toLocaleString()}</div>
                        <div><strong>Creator:</strong> {viewingManifest.creator}</div>
                    </div>
                </div>
                <table className="manifest-table">
                    <thead>
                        <tr>
                            <th>Asset ID</th>
                            <th>Name</th>
                            <th>Customer</th>
                            <th>Finish Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {manifestAssets.map(a => (
                            <tr key={a.id}>
                                <td>{a.id}</td>
                                <td>{a.name}</td>
                                <td>{a.customer}</td>
                                <td>{new Date(a.finishDate).toLocaleDateString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className="manifest-footer">
                    <div>Authorized Signature: __________________________</div>
                    <div>Date: __________________________</div>
                </div>
            </div>
        );
    };

    return (
        <div className="team-page">
            {/* Manifest List Modal */}
            <Modal
                isOpen={showManifestList}
                onClose={() => setShowManifestList(false)}
                title="Recent Manifests"
                footer={<button className="btn btn-primary" onClick={() => setShowManifestList(false)}>Close</button>}
            >
                <div className="manifest-list">
                    {manifests && manifests.length > 0 ? (
                        manifests.sort((a, b) => new Date(b.date) - new Date(a.date)).map(m => (
                            <div key={m.id} className="manifest-item">
                                <div>
                                    <strong>{m.id}</strong> - {new Date(m.date).toLocaleDateString()}
                                    <span className="text-muted block text-sm">({m.assetIds.length} items)</span>
                                </div>
                                <button className="btn btn-secondary btn-sm" onClick={() => {
                                    setViewingManifest(m);
                                    setShowManifestList(false);
                                }}>View</button>
                            </div>
                        ))
                    ) : <div className="text-muted">No manifests found.</div>}
                </div>
            </Modal>

            {/* Manifest View Modal */}
            <Modal
                isOpen={!!viewingManifest}
                onClose={() => setViewingManifest(null)}
                title={`Manifest ${viewingManifest?.id}`}
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setViewingManifest(null)}>Close</button>
                        <button className="btn btn-primary" onClick={handlePrintManifest}>
                            <Printer size={16} /> Print
                        </button>
                    </>
                }
            >
                {renderManifestView()}
            </Modal>

            {/* ... Other Modals ... */}

            {/* Edit Asset Modal */}
            <Modal
                isOpen={isEditModalOpen}
                onClose={() => setEditModalOpen(false)}
                title="Edit Asset Data"
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setEditModalOpen(false)}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleSaveEdit}>Save Changes</button>
                    </>
                }
            >
                {renderEditContent()}
            </Modal>

            {/* History Modal */}
            <Modal
                isOpen={isHistoryModalOpen}
                onClose={() => setHistoryModalOpen(false)}
                title="Asset Audit Log"
                footer={
                    <button className="btn btn-primary" onClick={() => setHistoryModalOpen(false)}>Close</button>
                }
            >
                {/* ... History Content ... */}
                <div className="history-list">
                    {historyAssetId && getAssetHistory(historyAssetId).length > 0 ? (
                        getAssetHistory(historyAssetId)
                            .sort((a, b) => new Date(b.date) - new Date(a.date))
                            .map((entry, idx) => (
                                <div key={idx} className="history-item">
                                    <div className="history-header">
                                        <span className="history-type">{entry.type}</span>
                                        <span className="history-date">{new Date(entry.date).toLocaleString()}</span>
                                    </div>
                                    <div className="history-user">by {entry.user}</div>
                                    {entry.note && <div className="history-note">{entry.note}</div>}
                                </div>
                            ))
                    ) : (
                        <div className="text-muted">No history recorded.</div>
                    )}
                </div>
            </Modal>

            {/* Lightbox Modal */}
            <Modal
                isOpen={!!lightboxImage}
                onClose={() => setLightboxImage(null)}
                title="Image View"
            >
                {lightboxImage && <img src={lightboxImage} alt="Full View" className="lightbox-img" />}
            </Modal>

            {/* Add Photo / Asset / Flag Modals */}
            <Modal
                isOpen={isPhotoModalOpen}
                onClose={() => setPhotoModalOpen(false)}
                title="Add Additional Photo"
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setPhotoModalOpen(false)}>Cancel</button>
                        <button className="btn btn-primary" onClick={confirmAddPhoto} disabled={!newPhotoData}>Save Photo</button>
                    </>
                }
            >
                <div className="form-group">
                    <label className="btn btn-secondary w-full">
                        <Camera size={20} />
                        <span>Take Photo / Upload</span>
                        <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="hidden"
                            style={{ display: 'none' }}
                            onChange={handlePhotoCapture}
                        />
                    </label>
                    {newPhotoData && (
                        <div className="image-preview" style={{ height: '300px' }}>
                            <img src={newPhotoData} alt="Preview" />
                        </div>
                    )}
                </div>
            </Modal>

            <Modal
                isOpen={isAddModalOpen}
                onClose={() => setAddModalOpen(false)}
                title="Intake New Asset"
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setAddModalOpen(false)}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleCreate} disabled={!newItem.name.trim()}>Create Asset</button>
                    </>
                }
            >
                {/* ... Add Asset Form ... */}
                <div className="form-group">
                    <label>Customer</label>
                    <select
                        className="form-select"
                        value={newItem.customer}
                        onChange={(e) => setNewItem({ ...newItem, customer: e.target.value })}
                    >
                        {CUSTOMERS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>

                <div className="form-group">
                    <label>Asset Name / ID</label>
                    <input
                        type="text"
                        className="form-input w-full"
                        placeholder="e.g. Turbine-X-99"
                        value={newItem.name}
                        onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                    />
                </div>

                <div className="form-group">
                    <label>Expected Finish Date</label>
                    <input
                        type="datetime-local"
                        className="form-input w-full"
                        value={newItem.finishDate}
                        onChange={(e) => setNewItem({ ...newItem, finishDate: e.target.value })}
                    />
                </div>

                <div className="form-group">
                    <label>Evidence Photo</label>
                    <label className="btn btn-secondary w-full">
                        <Camera size={20} />
                        <span>Take Photo / Upload</span>
                        <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="hidden"
                            style={{ display: 'none' }}
                            onChange={handleImageChange}
                        />
                    </label>
                    {newItem.image && (
                        <div className="image-preview">
                            <img src={newItem.image} alt="Preview" />
                        </div>
                    )}
                </div>
            </Modal>

            <Modal
                isOpen={isFlagModalOpen}
                onClose={() => setFlagModalOpen(false)}
                title="Flag Asset Issue"
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setFlagModalOpen(false)}>Cancel</button>
                        <button className="btn btn-danger" onClick={confirmFlag} disabled={!flagReason.trim()}>Flag Issue</button>
                    </>
                }
            >
                <div className="form-group">
                    <label>Describe the issue:</label>
                    <textarea
                        className="form-input"
                        rows="4"
                        value={flagReason}
                        onChange={(e) => setFlagReason(e.target.value)}
                        placeholder="e.g. Surface scratch detected, Painting uneven..."
                        autoFocus
                    />
                </div>
            </Modal>

            <div className="page-header">
                <h1 className="page-title">{teamName} Station</h1>
                {teamName === 'Intake' && (
                    <button
                        className="btn btn-primary"
                        onClick={() => setAddModalOpen(true)}
                    >
                        <Plus size={20} /> New Asset
                    </button>
                )}
                {teamName === 'Logistic' && (
                    <div className="flex gap-2">
                        <button className="btn btn-secondary" onClick={() => setShowManifestList(true)}>
                            <FileText size={20} /> History
                        </button>
                        <button
                            className="btn btn-primary"
                            disabled={selectedAssets.length === 0}
                            onClick={handleCreateManifest}
                        >
                            <CheckSquare size={20} /> Create Manifesto ({selectedAssets.length})
                        </button>
                    </div>
                )}
            </div>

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

            <div className="assets-grid">
                {filteredCurrentAssets.length === 0 ? (
                    <div className="empty-message">No assets currently at this station.</div>
                ) : (
                    filteredCurrentAssets.map(asset => {
                        // Safe image access
                        const mainImage = asset.images && asset.images.length > 0
                            ? asset.images[asset.images.length - 1].url
                            : null;

                        const isSelected = selectedAssets.includes(asset.id);

                        return (
                            <div key={asset.id} className={`asset-card ${asset.status === 'Issue' ? 'has-issue' : ''} ${isSelected ? 'ring-2 ring-blue-500' : ''}`}>
                                {teamName === 'Logistic' && (
                                    <div className="asset-checkbox-wrapper">
                                        <input
                                            type="checkbox"
                                            className="asset-checkbox"
                                            checked={isSelected}
                                            onChange={() => toggleAssetSelection(asset.id)}
                                        />
                                    </div>
                                )}
                                {mainImage && (
                                    <img
                                        src={mainImage}
                                        alt="Asset"
                                        className="asset-thumbnail"
                                        onClick={() => setLightboxImage(mainImage)}
                                    />
                                )}

                                {/* Gallery Strip */}
                                {asset.images && asset.images.length > 1 && (
                                    <div className="photo-gallery">
                                        {asset.images.map((img, idx) => (
                                            <img
                                                key={idx}
                                                src={img.url}
                                                className="gallery-thumb"
                                                alt="thumb"
                                                onClick={() => setLightboxImage(img.url)}
                                            />
                                        ))}
                                    </div>
                                )}

                                <div className="asset-header">
                                    <h3>{asset.name}</h3>
                                    <span className={`status-badge ${asset.status.toLowerCase()}`}>{asset.status}</span>
                                </div>

                                <div className="asset-meta">
                                    {asset.customer && <span><strong>Client:</strong> {asset.customer}</span>}
                                    {asset.finishDate && <span><strong>Due:</strong> {new Date(asset.finishDate).toLocaleDateString()}</span>}
                                </div>

                                {asset.status === 'Issue' && (
                                    <div className="asset-issues">
                                        {asset.issues.map((i, idx) => (
                                            <div key={idx} className="issue-text-sm">⚠️ {i.text}</div>
                                        ))}
                                        <div className="issue-note">Pending Manager Resolution</div>
                                    </div>
                                )}

                                <div className="asset-actions">
                                    <button
                                        className="btn btn-secondary btn-sm"
                                        title="View History"
                                        onClick={() => openHistoryModal(asset.id)}
                                    >
                                        <span>🕒</span>
                                    </button>

                                    <button
                                        className="btn btn-secondary btn-sm"
                                        title="Add Photo"
                                        onClick={() => openPhotoModal(asset.id)}
                                    >
                                        <Camera size={16} />
                                    </button>

                                    <button
                                        className="btn btn-secondary btn-sm"
                                        title="Edit Data"
                                        onClick={() => openEditModal(asset.id)}
                                    >
                                        <Edit size={16} />
                                    </button>

                                    <button
                                        className="btn btn-secondary btn-sm text-error"
                                        onClick={() => openFlagModal(asset.id)}
                                        disabled={asset.status === 'Issue'}
                                    >
                                        <AlertTriangle size={16} /> Flag
                                    </button>

                                    {teamName !== 'Logistic' && (
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => handleNext(asset.id)}
                                            disabled={asset.status === 'Issue'}
                                        >
                                            <ArrowRight size={16} /> {nextStage ? `Send to ${nextStage}` : 'Mark Shipped'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default TeamPage;
