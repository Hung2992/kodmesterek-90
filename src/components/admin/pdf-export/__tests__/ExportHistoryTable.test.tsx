
import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ExportHistoryTable } from '../ExportHistoryTable';

describe('ExportHistoryTable', () => {
  it('renders loading state correctly', () => {
    render(<ExportHistoryTable isLoading={true} />);
    expect(screen.getByText('Export lista betöltése...')).toBeInTheDocument();
  });

  it('renders export history table correctly', () => {
    render(<ExportHistoryTable isLoading={false} />);
    
    // Check table headers
    expect(screen.getByText('Típus')).toBeInTheDocument();
    expect(screen.getByText('Dátum')).toBeInTheDocument();
    expect(screen.getByText('Állapot')).toBeInTheDocument();
    expect(screen.getByText('Méret')).toBeInTheDocument();
    expect(screen.getByText('Műveletek')).toBeInTheDocument();
    
    // Check if mock data is rendered
    expect(screen.getByText('Befektetői Prezentáció')).toBeInTheDocument();
    expect(screen.getByText('Technikai Dokumentáció')).toBeInTheDocument();
    expect(screen.getByText('Vállalati Ajánlat')).toBeInTheDocument();
  });

  it('renders download buttons for completed exports', () => {
    render(<ExportHistoryTable isLoading={false} />);
    
    const downloadButtons = screen.getAllByText('Letöltés');
    expect(downloadButtons.length).toBeGreaterThan(0);
  });

  it('shows generating status for in-progress exports', () => {
    render(<ExportHistoryTable isLoading={false} />);
    
    expect(screen.getByText('Generálás folyamatban...')).toBeInTheDocument();
  });
});
