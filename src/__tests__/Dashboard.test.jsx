import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Dashboard from '../pages/Dashboard';
import api from '../api';

jest.mock('../api');
jest.mock('socket.io-client');

describe('Dashboard page', () => {
  beforeEach(() => {
    localStorage.setItem('dt_token', 'tok');
    localStorage.setItem('dt_userId', 'u1');
    api.get = jest.fn((path) => {
      if (path === '/twin/live') return Promise.resolve({ data: { heartRate: { current: 70, threshold: 100 }, oxygen: { current: 98, threshold: 92 }, bloodPressure: { current: '120/80', threshold: '160/100' }, derived: { Derived_MAP: 95 } } });
      return Promise.resolve({ data: [] });
    });
  });

  afterEach(() => { localStorage.clear(); jest.clearAllMocks(); });

  test('renders dashboard and heartbeat cards', async () => {
    render(<Dashboard />);
    await waitFor(() => expect(screen.getByText(/Prediction/i)).toBeInTheDocument());
    expect(screen.getByText(/heartRate/i)).toBeInTheDocument();
  });
});
