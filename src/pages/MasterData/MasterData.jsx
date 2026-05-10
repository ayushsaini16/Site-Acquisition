import React, { useState } from 'react';
import './MasterData.css';
import GenericModule from './GenericModule';

// Configuration for each module based on requirements
const CONFIG = {
  Workflow: {
    id: 'Workflow',
    title: 'Workflow',
    fields: [
      { name: 'workflowId', label: 'Workflow ID', required: true },
      { name: 'workflowName', label: 'Workflow Name', required: true },
      { name: 'cancelMessage', label: 'Cancel Message', required: true },
      { name: 'completionMessage', label: 'Completion Message', required: true }
    ],
    columns: [
      { key: 'workflowId', label: 'Workflow ID' },
      { key: 'workflowName', label: 'Workflow Name' },
      { key: 'cancelMessage', label: 'Cancel Message' },
      { key: 'completionMessage', label: 'Completion Message' }
    ],
    initialData: [
      { id: 1, workflowId: 'WF-01', workflowName: 'Payment Process', cancelMessage: 'Payment-Process-Cancel', completionMessage: 'Payment-Process-Complete' },
      { id: 2, workflowId: 'WF-02', workflowName: 'Ticket Management', cancelMessage: 'Cancel Request', completionMessage: 'Completed' }
    ]
  },
  Task: {
    id: 'Task',
    title: 'Task',
    fields: [
      { name: 'workflow', label: 'Workflow', type: 'select', options: [
        { value: 'Payment Process', label: 'Payment Process' },
        { value: 'Ticket Management', label: 'Ticket Management' }
      ] },
      { name: 'taskId', label: 'Task ID', required: true },
      { name: 'taskName', label: 'Task Name', required: true },
      { name: 'taskOrder', label: 'Task Order', type: 'number', required: true }
    ],
    columns: [
      { key: 'workflow', label: 'Workflow' },
      { key: 'taskId', label: 'Task ID' },
      { key: 'taskName', label: 'Task Name' },
      { key: 'taskOrder', label: 'Task Order' }
    ],
    initialData: [
      { id: 1, workflow: 'Payment Process', taskId: 'TSK-101', taskName: 'Approve Payment', taskOrder: '1' }
    ]
  },
  MasterSequence: {
    id: 'MasterSequence',
    title: 'Master Sequence',
    fields: [
      { name: 'sequenceId', label: 'Sequence ID', required: true },
      { name: 'sequenceName', label: 'Sequence Name', required: true },
      { name: 'prefix', label: 'Prefix', required: true },
      { name: 'suffix', label: 'Suffix', required: false },
      { name: 'segregator', label: 'Segregator', required: true },
      { name: 'currentValue', label: 'Current Value', type: 'number', required: true },
      { name: 'paddingLength', label: 'Padding Length', type: 'number', required: true },
      { name: 'paddingCharacter', label: 'Padding Character', required: true }
    ],
    columns: [
      { key: 'sequenceId', label: 'Sequence ID' },
      { key: 'sequenceName', label: 'Sequence Name' },
      { key: 'prefix', label: 'Prefix' },
      { key: 'currentValue', label: 'Current Value' }
    ],
    initialData: [
      { id: 1, sequenceId: 'SEQ-1', sequenceName: 'Invoice Seq', prefix: 'INV', suffix: '', segregator: '-', currentValue: '1000', paddingLength: '4', paddingCharacter: '0' }
    ]
  },
  Operator: {
    id: 'Operator',
    title: 'Operator',
    fields: [
      { name: 'name', label: 'Name', required: true }
    ],
    columns: [
      { key: 'name', label: 'Name' }
    ],
    initialData: [
      { id: 1, name: 'Admin Operator' }
    ]
  },
  Region: {
    id: 'Region',
    title: 'Region',
    fields: [
      { name: 'region', label: 'Region', required: true }
    ],
    columns: [
      { key: 'region', label: 'Region' }
    ],
    initialData: [
      { id: 1, region: 'North America' },
      { id: 2, region: 'Europe' }
    ]
  },
  District: {
    id: 'District',
    title: 'District',
    fields: [
      { name: 'region', label: 'Region', type: 'select', options: [
        { value: 'North America', label: 'North America' },
        { value: 'Europe', label: 'Europe' }
      ] },
      { name: 'district', label: 'District', required: true }
    ],
    columns: [
      { key: 'region', label: 'Region' },
      { key: 'district', label: 'District' }
    ],
    initialData: [
      { id: 1, region: 'North America', district: 'New York Area' }
    ]
  },
  City: {
    id: 'City',
    title: 'City',
    fields: [
      { name: 'district', label: 'District', type: 'select', options: [
        { value: 'New York Area', label: 'New York Area' }
      ] },
      { name: 'city', label: 'City', required: true }
    ],
    columns: [
      { key: 'district', label: 'District' },
      { key: 'city', label: 'City' }
    ],
    initialData: [
      { id: 1, district: 'New York Area', city: 'Manhattan' }
    ]
  }
};

const MODULES_LIST = [
  'Workflow',
  'Task',
  'MasterSequence',
  'Operator',
  'Region',
  'District',
  'City'
];

export default function MasterData() {
  const [activeModuleId, setActiveModuleId] = useState('Workflow');
  const activeModule = CONFIG[activeModuleId];

  return (
    <div className="md-layout">
      {/* Secondary Sidebar */}
      <div className="md-sidebar">
        {MODULES_LIST.map((key) => {
          const mod = CONFIG[key];
          return (
            <div 
              key={key} 
              className={`md-sidebar-item ${activeModuleId === key ? 'active' : ''}`}
              onClick={() => setActiveModuleId(key)}
            >
              {mod.title}
            </div>
          );
        })}
      </div>

      {/* Main Content Area */}
      <div className="md-content">
        <GenericModule 
          key={activeModuleId} // remounts when changing module to reset state 
          title={activeModule.title}
          fields={activeModule.fields}
          columns={activeModule.columns}
          initialData={activeModule.initialData}
        />
      </div>
    </div>
  );
}
