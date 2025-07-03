
import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { StatusBadge, getStatusIcon } from '../StatusBadge';

describe('StatusBadge', () => {
  it('renders completed status correctly', () => {
    render(<StatusBadge status="completed" />);
    expect(screen.getByText('Kész')).toBeInTheDocument();
  });

  it('renders generating status correctly', () => {
    render(<StatusBadge status="generating" />);
    expect(screen.getByText('Generálás')).toBeInTheDocument();
  });

  it('renders failed status correctly', () => {
    render(<StatusBadge status="failed" />);
    expect(screen.getByText('Hiba')).toBeInTheDocument();
  });

  it('renders unknown status correctly', () => {
    render(<StatusBadge status="unknown" />);
    expect(screen.getByText('Ismeretlen')).toBeInTheDocument();
  });
});

describe('getStatusIcon', () => {
  it('returns correct icon for each status', () => {
    const completedIcon = getStatusIcon('completed');
    const generatingIcon = getStatusIcon('generating');
    const failedIcon = getStatusIcon('failed');
    const unknownIcon = getStatusIcon('unknown');

    expect(completedIcon.props.className).toContain('text-green-500');
    expect(generatingIcon.props.className).toContain('text-orange-500');
    expect(failedIcon.props.className).toContain('text-red-500');
    expect(unknownIcon.props.className).toContain('text-gray-400');
  });
});
