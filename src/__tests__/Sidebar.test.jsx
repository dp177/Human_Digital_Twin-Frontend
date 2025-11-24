import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Sidebar from '../components/Sidebar';

describe('Sidebar', () => {
  beforeEach(() => localStorage.clear());
  test('renders nav links and toggles collapse state', () => {
    render(<Sidebar />);
    expect(screen.getByText(/Overview/i)).toBeInTheDocument();
    const btn = screen.getByRole('button', { name: /Collapse sidebar|Expand sidebar/i });
    fireEvent.click(btn);
    // collapsed flag saved to localStorage
    expect(localStorage.getItem('dt_sidebar_collapsed')).toBe('1');
  });
});
