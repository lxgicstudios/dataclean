#!/usr/bin/env node

const fs = require('fs');
const {
  parseCSV, toCSV, clean, fixDates, fixEmails, fixPhones,
  fixBooleans, normalizeText, dedup, dropna, fillna
} = require('../src/index');

const args = process.argv.slice(2);
const command = args[0];
const filePath = args[1];

function getArg(name) {
  const idx = args.indexOf(`--${name}`);
  return idx >= 0 ? args[idx + 1] : null;
}

function getOutput() {
  return getArg('o') || getArg('output');
}

function loadData(path) {
  const content = fs.readFileSync(path, 'utf-8');
  if (path.endsWith('.json')) return JSON.parse(content);
  return parseCSV(content);
}

function saveData(data, path) {
  const content = path.endsWith('.json') 
    ? JSON.stringify(data, null, 2)
    : toCSV(data);
  fs.writeFileSync(path, content);
}

async function main() {
  try {
    if (command === 'help' || command === '--help' || command === '-h' || !command) {
      console.log(`
dataclean - Data Cleaning CLI

Usage:
  dataclean <command> <file> [options]

Commands:
  auto <file>             Auto-detect and fix issues
  dates <file>            Fix date formats
  email <file>            Normalize emails
  phone <file>            Normalize phone numbers
  bool <file>             Fix boolean values
  text <file>             Normalize text
  dedup <file>            Remove duplicates
  dropna <file>           Drop rows with nulls
  fillna <file>           Fill null values

Options:
  --column <name>         Target column
  --on <cols>             Columns for dedup (comma-separated)
  --value <val>           Fill value for fillna
  --case <type>           Case for text: lower, upper, title
  --format <fmt>          Format (e164 for phones)
  -o, --output <file>     Output file

Examples:
  dataclean auto data.csv -o clean.csv
  dataclean dates data.csv --column created_at
  dataclean dedup data.csv --on email
  dataclean phone data.csv --column phone --format e164
`);
      process.exit(0);
    }

    if (!filePath || !fs.existsSync(filePath)) {
      throw new Error('File path required');
    }

    let data = loadData(filePath);
    const column = getArg('column');
    const output = getOutput();

    switch (command) {
      case 'auto':
        data = clean(data);
        console.error(`✓ Auto-cleaned ${data.length} rows`);
        break;

      case 'dates':
        if (!column) throw new Error('--column required');
        data = fixDates(data, column);
        console.error(`✓ Fixed dates in ${column}`);
        break;

      case 'email':
        if (!column) throw new Error('--column required');
        data = fixEmails(data, column);
        console.error(`✓ Normalized emails in ${column}`);
        break;

      case 'phone':
        if (!column) throw new Error('--column required');
        const format = getArg('format') || 'e164';
        data = fixPhones(data, column, format);
        console.error(`✓ Normalized phones in ${column}`);
        break;

      case 'bool':
        if (!column) throw new Error('--column required');
        data = fixBooleans(data, column);
        console.error(`✓ Fixed booleans in ${column}`);
        break;

      case 'text':
        if (!column) throw new Error('--column required');
        const caseType = getArg('case') || 'lower';
        data = normalizeText(data, column, { case: caseType });
        console.error(`✓ Normalized text in ${column}`);
        break;

      case 'dedup': {
        const onCols = (getArg('on') || '').split(',').filter(Boolean);
        if (onCols.length === 0) {
          onCols.push(...Object.keys(data[0] || {}));
        }
        const before = data.length;
        data = dedup(data, onCols);
        console.error(`✓ Removed ${before - data.length} duplicates`);
        break;
      }

      case 'dropna': {
        const cols = column ? column.split(',') : null;
        const before = data.length;
        data = dropna(data, cols);
        console.error(`✓ Dropped ${before - data.length} rows with nulls`);
        break;
      }

      case 'fillna':
        if (!column) throw new Error('--column required');
        const value = getArg('value') || '';
        data = fillna(data, column, value);
        console.error(`✓ Filled nulls in ${column}`);
        break;

      default:
        throw new Error(`Unknown command: ${command}`);
    }

    if (output) {
      saveData(data, output);
      console.error(`✓ Saved to ${output}`);
    } else {
      console.log(toCSV(data));
    }

  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

main();
