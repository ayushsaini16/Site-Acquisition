import React from 'react';

export default function DataTable({ columns, data, selectedRowId, onRowSelect }) {
  return (
    <div className="md-table-container">
      <table className="md-table">
        <thead>
          <tr>
            {columns.map((col, index) => (
              <th key={index}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{ textAlign: 'center', padding: '20px' }}>
                No records found.
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr 
                key={row.id} 
                className={selectedRowId === row.id ? 'selected' : ''}
                onClick={() => onRowSelect(row)}
              >
                {columns.map((col, index) => (
                  <td key={index}>{row[col.key]}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
