import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_ASSETS } from '../data/mockData';
import { useAuth } from './AuthContext';

const AssetContext = createContext(null);

export const AssetProvider = ({ children }) => {
    const [assets, setAssets] = useState([]);
    const [manifests, setManifests] = useState([]);
    const { user } = useAuth();

    useEffect(() => {
        const stored = localStorage.getItem('manageflow_assets');
        if (stored) {
            let parsed = JSON.parse(stored);
            // Migration: Ensure all assets have 'images' array of objects and 'history' array
            parsed = parsed.map(a => {
                let updates = {};

                // Migrate images: string[] -> { url, user, date }[]
                if (!a.images) {
                    updates.images = a.image ? [{ url: a.image, user: 'System', date: new Date().toISOString() }] : [];
                } else if (a.images.length > 0 && typeof a.images[0] === 'string') {
                    updates.images = a.images.map(img => ({ url: img, user: 'System', date: new Date().toISOString() }));
                }

                if (!a.history) updates.history = [];

                // Migrate issues: ensure user field
                if (a.issues && a.issues.length > 0) {
                    updates.issues = a.issues.map(i => i.user ? i : { ...i, user: 'System' });
                }

                return { ...a, ...updates };
            });
            setAssets(parsed);
        } else {
            setAssets(INITIAL_ASSETS.map(a => ({ ...a, images: [], history: [] })));
            localStorage.setItem('manageflow_assets', JSON.stringify(INITIAL_ASSETS));
        }

        const storedManifests = localStorage.getItem('manageflow_manifests');
        if (storedManifests) {
            setManifests(JSON.parse(storedManifests));
        }
    }, []);

    const createLogEntry = (type, note = '') => ({
        id: Date.now().toString() + Math.random(),
        date: new Date().toISOString(),
        user: user ? user.name : 'System',
        type,
        note
    });

    const addPhoto = (id, photoUrl) => {
        const photoObj = {
            url: photoUrl,
            user: user ? user.name : 'System',
            date: new Date().toISOString()
        };
        const updated = assets.map(a =>
            a.id === id ? {
                ...a,
                images: [...(a.images || []), photoObj],
                history: [...(a.history || []), createLogEntry('PHOTO_ADDED')]
            } : a
        );
        setAssets(updated);
        localStorage.setItem('manageflow_assets', JSON.stringify(updated));
    };

    const deletePhoto = (assetId, photoIndex) => {
        const updated = assets.map(a => {
            if (a.id === assetId) {
                const newImages = [...(a.images || [])];
                newImages.splice(photoIndex, 1);
                return {
                    ...a,
                    images: newImages,
                    history: [...(a.history || []), createLogEntry('PHOTO_DELETED')]
                };
            }
            return a;
        });
        setAssets(updated);
        localStorage.setItem('manageflow_assets', JSON.stringify(updated));
    };

    const updateAssetDate = (id, newDate) => {
        const updated = assets.map(a =>
            a.id === id ? {
                ...a,
                finishDate: newDate,
                history: [...(a.history || []), createLogEntry('DATE_UPDATED', `New Date: ${newDate}`)]
            } : a
        );
        setAssets(updated);
        localStorage.setItem('manageflow_assets', JSON.stringify(updated));
    };

    const updateAssetStage = (id, newStage) => {
        const updated = assets.map(a =>
            a.id === id ? {
                ...a,
                stage: newStage,
                status: 'OK',
                history: [...(a.history || []), createLogEntry('STAGE_CHANGE', `Moved to ${newStage}`)]
            } : a
        );
        setAssets(updated);
        localStorage.setItem('manageflow_assets', JSON.stringify(updated));
    };

    const flagIssue = (id, issueText) => {
        const newIssue = {
            id: Date.now().toString(),
            text: issueText,
            user: user ? user.name : 'System',
            date: new Date().toISOString()
        };
        const updated = assets.map(a =>
            a.id === id ? {
                ...a,
                status: 'Issue',
                issues: [...(a.issues || []), newIssue],
                history: [...(a.history || []), createLogEntry('ISSUE_FLAGGED', issueText)]
            } : a
        );
        setAssets(updated);
        localStorage.setItem('manageflow_assets', JSON.stringify(updated));
    };

    const updateIssue = (assetId, issueId, newText) => {
        const updated = assets.map(a => {
            if (a.id === assetId) {
                const newIssues = a.issues.map(i =>
                    i.id === issueId ? { ...i, text: newText } : i
                );
                return {
                    ...a,
                    issues: newIssues,
                    history: [...(a.history || []), createLogEntry('ISSUE_UPDATED', `Updated to: ${newText}`)]
                };
            }
            return a;
        });
        setAssets(updated);
        localStorage.setItem('manageflow_assets', JSON.stringify(updated));
    };

    const resolveIssue = (id, resolutionNote) => {
        const updated = assets.map(a =>
            a.id === id ? {
                ...a,
                status: 'OK',
                issues: [], // Clear active issues
                history: [...(a.history || []), createLogEntry('ISSUE_RESOLVED', resolutionNote)]
            } : a
        );
        setAssets(updated);
        localStorage.setItem('manageflow_assets', JSON.stringify(updated));
    };

    const addAsset = ({ name, customer, image, finishDate }) => {
        const photoObj = image ? { url: image, user: user ? user.name : 'System', date: new Date().toISOString() } : null;

        const newAsset = {
            id: Date.now().toString(),
            name,
            customer,
            image, // Keep for backward compat / primary ref
            images: photoObj ? [photoObj] : [],
            finishDate,
            stage: 'Intake',
            status: 'OK',
            issues: [],
            history: [createLogEntry('CREATED', 'Asset Intaken')]
        };
        const updated = [...assets, newAsset];
        setAssets(updated);
        localStorage.setItem('manageflow_assets', JSON.stringify(updated));
    };

    const createManifest = (assetIds) => {
        const manifestId = 'M-' + Date.now().toString().slice(-6);
        const newManifest = {
            id: manifestId,
            date: new Date().toISOString(),
            creator: user ? user.name : 'Logistic Team',
            assetIds: assetIds,
            status: 'Shipped'
        };

        // Save Manifest
        const updatedManifests = [newManifest, ...manifests];
        setManifests(updatedManifests);
        localStorage.setItem('manageflow_manifests', JSON.stringify(updatedManifests));

        // Update Assets to Shipped
        const updatedAssets = assets.map(a =>
            assetIds.includes(a.id)
                ? {
                    ...a,
                    stage: 'Shipped',
                    manifestId: manifestId,
                    history: [...(a.history || []), createLogEntry('SHIPPED', `Added to Manifest ${manifestId}`)]
                }
                : a
        );
        setAssets(updatedAssets);
        localStorage.setItem('manageflow_assets', JSON.stringify(updatedAssets));
        return manifestId;
    };

    return (
        <AssetContext.Provider value={{
            assets,
            manifests,
            updateAssetStage,
            flagIssue,
            resolveIssue,
            addAsset,
            addPhoto,
            deletePhoto,
            updateAssetDate,
            updateIssue,
            createManifest
        }}>
            {children}
        </AssetContext.Provider>
    );
};

export const useAssets = () => useContext(AssetContext);
