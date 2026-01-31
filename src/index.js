/**
 * dataclean - Data Cleaning CLI
 * Fix dates, normalize text, remove duplicates, handle nulls
 */

const fs = require('fs');

function parseCSV(content) {
  const lines = content.split('\n').filter(l => l.trim());
  if (lines.length === 0) return [];
  
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  const data = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
    const row = {};
    headers.forEach((h, j) => row[h] = values[j] || '');
    data.push(row);
  }
  
  return data;
}

function toCSV(data) {
  if (data.length === 0) return '';
  const headers = Object.keys(data[0]);
  const lines = [headers.join(',')];
  for (const row of data) {
    lines.push(headers.map(h => {
      const v = String(row[h] || '');
      return v.includes(',') ? `"${v}"` : v;
    }).join(','));
  }
  return lines.join('\n');
}

// Date parsing and normalization
function fixDates(data, column, format = 'iso') {
  const datePatterns = [
    /(\d{4})-(\d{2})-(\d{2})/,           // ISO
    /(\d{2})\/(\d{2})\/(\d{4})/,          // US
    /(\d{2})-(\d{2})-(\d{4})/,            // EU
    /(\d{2})\.(\d{2})\.(\d{4})/,          // EU dot
    /(\w+ \d+, \d{4})/,                    // Month D, YYYY
  ];
  
  return data.map(row => {
    const value = row[column];
    if (!value) return row;
    
    try {
      const date = new Date(value);
      if (!isNaN(date)) {
        row[column] = date.toISOString().split('T')[0];
      }
    } catch {}
    
    return row;
  });
}

// Email normalization
function fixEmails(data, column) {
  return data.map(row => {
    const email = row[column];
    if (!email) return row;
    
    row[column] = email.toLowerCase().trim();
    return row;
  });
}

// Phone normalization
function fixPhones(data, column, format = 'e164') {
  return data.map(row => {
    let phone = row[column];
    if (!phone) return row;
    
    // Remove all non-digits
    const digits = phone.replace(/\D/g, '');
    
    if (format === 'e164' && digits.length === 10) {
      row[column] = `+1${digits}`;
    } else if (format === 'national' && digits.length >= 10) {
      row[column] = `(${digits.slice(-10, -7)}) ${digits.slice(-7, -4)}-${digits.slice(-4)}`;
    } else {
      row[column] = digits;
    }
    
    return row;
  });
}

// Boolean normalization
function fixBooleans(data, column) {
  const truthy = ['yes', 'true', '1', 'y', 'on', 'active'];
  const falsy = ['no', 'false', '0', 'n', 'off', 'inactive'];
  
  return data.map(row => {
    const value = String(row[column] || '').toLowerCase().trim();
    if (truthy.includes(value)) row[column] = true;
    else if (falsy.includes(value)) row[column] = false;
    return row;
  });
}

// Text normalization
function normalizeText(data, column, options = {}) {
  return data.map(row => {
    let value = row[column];
    if (!value) return row;
    
    value = value.trim();
    value = value.replace(/\s+/g, ' '); // Normalize spaces
    
    if (options.case === 'lower') value = value.toLowerCase();
    else if (options.case === 'upper') value = value.toUpperCase();
    else if (options.case === 'title') {
      value = value.toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
    }
    
    row[column] = value;
    return row;
  });
}

// Remove duplicates
function dedup(data, keys) {
  const seen = new Set();
  return data.filter(row => {
    const key = keys.map(k => row[k]).join('|');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// Drop rows with nulls
function dropna(data, columns) {
  return data.filter(row => {
    const cols = columns || Object.keys(row);
    return cols.every(c => row[c] !== null && row[c] !== undefined && row[c] !== '');
  });
}

// Fill null values
function fillna(data, column, value) {
  return data.map(row => {
    if (row[column] === null || row[column] === undefined || row[column] === '') {
      row[column] = value;
    }
    return row;
  });
}

// Auto-clean common issues
function clean(data) {
  // Trim all strings
  data = data.map(row => {
    for (const key of Object.keys(row)) {
      if (typeof row[key] === 'string') {
        row[key] = row[key].trim();
      }
    }
    return row;
  });
  
  // Auto-detect and fix emails
  const emailCols = Object.keys(data[0] || {}).filter(k => 
    k.toLowerCase().includes('email')
  );
  for (const col of emailCols) {
    data = fixEmails(data, col);
  }
  
  // Auto-detect and fix dates
  const dateCols = Object.keys(data[0] || {}).filter(k =>
    ['date', 'created', 'updated', 'time', 'timestamp'].some(d => k.toLowerCase().includes(d))
  );
  for (const col of dateCols) {
    data = fixDates(data, col);
  }
  
  return data;
}

module.exports = {
  parseCSV,
  toCSV,
  fixDates,
  fixEmails,
  fixPhones,
  fixBooleans,
  normalizeText,
  dedup,
  dropna,
  fillna,
  clean
};
