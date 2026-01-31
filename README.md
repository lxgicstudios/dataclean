# dataclean

Data cleaning CLI. Fix dates, normalize text, remove duplicates, handle nulls. Batch data cleaning for CSV/JSON.

## Installation

```bash
npm install -g @lxgicstudios/dataclean
```

Or use directly:

```bash
npx @lxgicstudios/dataclean auto data.csv -o clean.csv
```

## Quick Start

```bash
# Auto-clean a CSV
dataclean auto data.csv -o clean.csv

# Fix dates
dataclean dates data.csv --column created_at

# Remove duplicates
dataclean dedup data.csv --on email
```

## What It Fixes

### Dates
- Parse any format
- Standardize to ISO
- Handle timezones
- Fix invalid dates

### Text
- Trim whitespace
- Normalize unicode
- Fix encoding
- Standardize case

### Numbers
- Remove currency symbols
- Parse percentages
- Handle locale formats
- Fix scientific notation

### Nulls
- Fill with defaults
- Remove null rows
- Interpolate values
- Flag missing data

## Commands

```bash
# Auto-detect and fix issues
dataclean auto messy.csv

# Normalize emails
dataclean email data.csv --column email

# Standardize phone numbers
dataclean phone data.csv --column phone --format e164

# Fix boolean values (yes/no/1/0 → true/false)
dataclean bool data.csv --column active

# Remove rows with nulls
dataclean dropna data.csv

# Fill nulls
dataclean fillna data.csv --column age --value 0

# Validate against schema
dataclean validate data.csv --schema schema.json
```

## Pipeline Mode

```bash
# Chain operations
cat data.csv | dataclean dates | dataclean email | dataclean dedup
```

## Programmatic Usage

```javascript
const { clean, fixDates, dedup, normalize } = require('@lxgicstudios/dataclean');

// Auto-clean data
const cleaned = clean(data);

// Fix dates in column
const fixed = fixDates(data, 'created_at');

// Remove duplicates
const unique = dedup(data, ['email']);

// Normalize text
const normalized = normalize(data, 'name', { case: 'title' });
```

## Why dataclean?

- **Auto-detection** - Identifies and fixes common issues
- **Pipeline friendly** - Chain operations together
- **Zero config** - Smart defaults that just work
- **Extensible** - Custom schemas and validators

---

**Built by [LXGIC Studios](https://lxgicstudios.com)**

🔗 [GitHub](https://github.com/lxgicstudios/dataclean) · [Twitter](https://x.com/lxgicstudios)
