import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import VitalGraphs from '../components/VitalGraphs';
import api from '../api';

jest.mock('../api');

describe('VitalGraphs', () => {
  beforeEach(() => {
    api.get = jest.fn((path) => Promise.resolve({ data: [] }));
  });

  test('renders chart placeholders for vitals and derived', async () => {
    render(<VitalGraphs userId={'u1'} twinState={{ heartRate: { current: 72 } }} />);
    // the mock Line chart exposes data-testid
    await waitFor(() => expect(screen.getAllByTestId('mock-line-chart').length).toBeGreaterThan(0));
  });
});
