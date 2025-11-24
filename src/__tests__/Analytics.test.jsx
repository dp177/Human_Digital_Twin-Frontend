import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import Analytics from '../pages/Analytics';
import api from '../api';

jest.mock('../api');

describe('Analytics page', () => {
  beforeEach(() => {
    api.get = jest.fn((path) => {
      if (path === '/twin/live') return Promise.resolve({ data: { heartRate: { threshold: 100 } } });
      if (path.startsWith('/twin/history/')) return Promise.resolve({ data: [] });
      if (path.startsWith('/alerts/filter')) return Promise.resolve({ data: { items: [] } });
      return Promise.resolve({ data: [] });
    });
  });

  test('renders analytics sections for vitals', async () => {
    render(<Analytics />);
    await waitFor(() => expect(screen.getByText(/Analytics — Per-Vital Visualizations/i)).toBeInTheDocument());
    // check that one of the vitals heading renders
    expect(screen.getByText(/Heart Rate/i)).toBeInTheDocument();
  });
});
