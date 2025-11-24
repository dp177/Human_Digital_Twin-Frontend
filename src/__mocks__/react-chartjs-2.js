const React = require('react');

exports.Line = ({ data, options }) => {
  return React.createElement('div', { 'data-testid': 'mock-line-chart' }, 'Chart');
};

exports.Bar = ({ data }) => React.createElement('div', { 'data-testid': 'mock-bar-chart' }, 'BarChart');
