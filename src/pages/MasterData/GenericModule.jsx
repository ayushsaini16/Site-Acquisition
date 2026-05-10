import React, { useState } from 'react';
import DataTable from './components/DataTable';
import FormModal from './components/FormModal';
import ConfirmDialog from './components/ConfirmDialog';

export default function GenericModule({ title, columns, fields, initialData }) {
  const [data, setData] = useState(initialData || []);
  const [selectedRow, setSelectedRow] = useState(null);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  
  const [modalMode, setModalMode] = useState('new');

  const handleRowSelect = (row) => {
    setSelectedRow(row.id === selectedRow?.id ? null : row);
  };

  const handleNew = () => {
    setModalMode('new');
    setIsFormOpen(true);
  };

  const handleEdit = () => {
    if (!selectedRow) {
      setIsInfoOpen(true);
      return;
    }
    setModalMode('edit');
    setIsFormOpen(true);
  };

  const handleDeleteClick = () => {
    if (!selectedRow) {
      setIsInfoOpen(true);
      return;
    }
    setIsConfirmOpen(true);
  };

  const handleDeleteConfirm = () => {
    setData(prev => prev.filter(r => r.id !== selectedRow.id));
    setSelectedRow(null);
    setIsConfirmOpen(false);
  };

  const handleSave = (formData) => {
    if (modalMode === 'new') {
      const newId = data.length ? Math.max(...data.map(d => d.id)) + 1 : 1;
      const newItem = { ...formData, id: newId };
      setData([...data, newItem]);
    } else {
      setData(prev => prev.map(r => r.id === selectedRow.id ? { ...formData, id: selectedRow.id } : r));
    }
    setIsFormOpen(false);
    setSelectedRow(null);
  };

  return (
    <>
      <div className="md-module-header">
        <h2 className="md-title">{title}</h2>
        <div className="md-toolbar">
          <button className="md-btn">Search</button>
          <button className="md-btn" onClick={handleNew}>New</button>
          <button className="md-btn" onClick={handleEdit}>Edit</button>
          <button className="md-btn" onClick={handleDeleteClick}>Delete</button>
        </div>
      </div>
      
      <div className="md-pagination-info">
        1 to {data.length} of {data.length}
      </div>

      <div className="md-table-container">
        <DataTable 
          columns={[{ key: 'id', label: 'Id' }, ...columns]} 
          data={data} 
          selectedRowId={selectedRow?.id} 
          onRowSelect={handleRowSelect} 
        />
      </div>

      <FormModal 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={`${modalMode === 'new' ? 'New' : 'Edit'} ${title}`}
        fields={fields}
        initialData={modalMode === 'edit' ? selectedRow : null}
        onSave={handleSave}
      />

      <ConfirmDialog 
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        title="Confirmation"
        message="Are you sure you want to delete this?"
        onConfirm={handleDeleteConfirm}
      />

      <ConfirmDialog 
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
        title="Information"
        message="No selection available."
        type="info"
      />
    </>
  );
}
