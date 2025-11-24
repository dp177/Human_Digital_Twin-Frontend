import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// Mock the api module used in Header to prevent network calls
jest.mock('../api', () => ({
  get: jest.fn(() => Promise.resolve({ data: { items: [] } }))
}));

// Mock react-router-dom hooks (useNavigate, Link)
jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom');
  return {
    __esModule: true,
    ...actual,
    useNavigate: () => jest.fn(),
    Link: ({ children, to }) => <a href={to}>{children}</a>
  };
});

import Header from '../components/Header';

describe('Header', () => {
  beforeEach(() => {
    // ensure localStorage has predictable values
    localStorage.setItem('dt_username', 'tester');
    localStorage.setItem('dt_email', 'tester@example.com');
  });

  afterEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  test('renders header title and live indicator and logout button', async () => {
    render(<Header username="Tester" />);

    expect(screen.getByText(/Digital Twin/i)).toBeInTheDocument();
    expect(screen.getByText(/Live/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Logout/i })).toBeInTheDocument();
    // alerts count should render (mocked empty)
    expect(screen.getByText('0')).toBeInTheDocument();
  });
});
