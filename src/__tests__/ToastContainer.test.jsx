import React from 'react';
import { render, screen } from '@testing-library/react';
import ToastContainer from '../components/ToastContainer';

describe('ToastContainer', () => {
  test('shows toast when dt-toast event dispatched', () => {
    render(<ToastContainer />);
    window.dispatchEvent(new CustomEvent('dt-toast', { detail: { message: 'Hello', type: 'success', timeout: 0 } }));
    expect(screen.getByText(/Hello/)).toBeInTheDocument();
  });
});
