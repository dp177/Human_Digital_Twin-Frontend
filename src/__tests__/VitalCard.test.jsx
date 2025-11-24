import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import VitalCard from '../components/VitalCard';

describe('VitalCard', () => {
  test('renders values and buttons, calls handlers', async () => {
    const onHistory = jest.fn();
    const onViewHistory = jest.fn();
    render(<VitalCard title="heartRate" current={95} threshold={100} unit="BPM" onHistory={onHistory} onViewHistory={onViewHistory} />);
    expect(screen.getByText(/heartRate/i)).toBeInTheDocument();
    const viewBtn = screen.getByRole('button', { name: /View History/i });
    const peekBtn = screen.getByRole('button', { name: /Quick Peek/i });
    await userEvent.click(viewBtn);
    expect(onViewHistory).toHaveBeenCalled();
    await userEvent.click(peekBtn);
    expect(onHistory).toHaveBeenCalled();
  });
});
