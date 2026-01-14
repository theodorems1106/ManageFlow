export const INITIAL_ASSETS = [
    { id: '101', name: 'Turbine Blade A', customer: 'Acme Corp', finishDate: '2026-01-20T10:00:00', stage: 'Intake', status: 'OK', issues: [] },
    { id: '102', name: 'Housing Unit B', customer: 'Wayne Enterprises', finishDate: '2026-01-18T14:00:00', stage: 'Prepping', status: 'OK', issues: [] },
    { id: '103', name: 'Valve Set C', customer: 'Stark Industries', finishDate: '2026-01-25T09:00:00', stage: 'Coating', status: 'OK', issues: [] },
    { id: '104', name: 'Bearing Assembly', customer: 'Cyberdyne Systems', finishDate: '2026-01-16T16:00:00', stage: 'Quality Check', status: 'OK', issues: [] },
    { id: '105', name: 'Nozzle Batch X', customer: 'Massive Dynamic', finishDate: '2026-01-22T11:00:00', stage: 'Intake', status: 'OK', issues: [] },
    { id: '106', name: 'Hydraulic Pump Y', customer: 'Acme Corp', finishDate: '2026-01-19T15:00:00', stage: 'Intake', status: 'OK', issues: [] },
    { id: '107', name: 'Main Rotor shaft', customer: 'Wayne Enterprises', finishDate: '2026-01-17T12:00:00', stage: 'Prepping', status: 'Issue', issues: [{ id: 'err1', text: 'Surface scratch detected', user: 'System', date: new Date().toISOString() }] },
];


export const TEAMS = ['Intake', 'Prepping', 'Coating', 'Quality Check', 'Logistic'];

export const CUSTOMERS = [
    'Acme Corp',
    'Wayne Enterprises',
    'Stark Industries',
    'Cyberdyne Systems',
    'Massive Dynamic'
];
