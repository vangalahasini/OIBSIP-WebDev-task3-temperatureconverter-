export type TemperatureUnit = 'celsius' | 'fahrenheit' | 'kelvin';

export interface UnitMeta {
  id: TemperatureUnit;
  label: string;
  symbol: string;
  absoluteZero: number;
  absoluteZeroLabel: string;
  example: string;
}

export const ABSOLUTE_ZERO_C = -273.15;
export const ABSOLUTE_ZERO_F = -459.67;
export const ABSOLUTE_ZERO_K = 0;

export const MAX_SAFE_VALUE = 1_000_000;
const EPSILON = 1e-9;

export const UNITS: UnitMeta[] = [
  {
    id: 'celsius',
    label: 'Celsius',
    symbol: '°C',
    absoluteZero: ABSOLUTE_ZERO_C,
    absoluteZeroLabel: '−273.15 °C',
    example: '22',
  },
  {
    id: 'fahrenheit',
    label: 'Fahrenheit',
    symbol: '°F',
    absoluteZero: ABSOLUTE_ZERO_F,
    absoluteZeroLabel: '−459.67 °F',
    example: '72',
  },
  {
    id: 'kelvin',
    label: 'Kelvin',
    symbol: 'K',
    absoluteZero: ABSOLUTE_ZERO_K,
    absoluteZeroLabel: '0 K',
    example: '295.15',
  },
];

export const UNIT_MAP: Record<TemperatureUnit, UnitMeta> = {
  celsius: UNITS[0],
  fahrenheit: UNITS[1],
  kelvin: UNITS[2],
};

export interface ConversionResult {
  inputValue: number;
  inputUnit: TemperatureUnit;
  celsius: number;
  fahrenheit: number;
  kelvin: number;
}

export interface ValidationError {
  kind: 'empty' | 'non_numeric' | 'absolute_zero' | 'out_of_range';
  message: string;
}

export type ValidationOutcome =
  | { valid: true; value: number }
  | { valid: false; error: ValidationError };

const STRICT_NUMERIC_PATTERN = /^[+-]?(\d+(\.\d*)?|\.\d+)$/;

export function validateTemperatureInput(
  rawInput: string,
  unit: TemperatureUnit,
): ValidationOutcome {
  const trimmed = rawInput.trim();

  if (trimmed === '') {
    return {
      valid: false,
      error: {
        kind: 'empty',
        message: 'Enter a temperature value to convert.',
      },
    };
  }

  if (!STRICT_NUMERIC_PATTERN.test(trimmed)) {
    return {
      valid: false,
      error: {
        kind: 'non_numeric',
        message: 'Please enter a valid number only (digits, optional minus sign, and decimal point).',
      },
    };
  }

  const numericValue = Number(trimmed);
  if (!Number.isFinite(numericValue)) {
    return {
      valid: false,
      error: {
        kind: 'non_numeric',
        message: 'The entered value could not be read as a finite number.',
      },
    };
  }

  const meta = UNIT_MAP[unit];
  if (numericValue < meta.absoluteZero - EPSILON) {
    const explanation =
      unit === 'kelvin'
        ? 'Kelvin cannot be negative because 0 K is the coldest temperature physically possible.'
        : `That is colder than absolute zero (${meta.absoluteZeroLabel}), the lowest possible temperature.`;
    return {
      valid: false,
      error: {
        kind: 'absolute_zero',
        message: `Invalid temperature: below absolute zero (${meta.absoluteZeroLabel}). ${explanation}`,
      },
    };
  }

  if (numericValue > MAX_SAFE_VALUE) {
    return {
      valid: false,
      error: {
        kind: 'out_of_range',
        message: `Please enter a value at or below ${MAX_SAFE_VALUE.toLocaleString()} ${meta.symbol}.`,
      },
    };
  }

  return { valid: true, value: numericValue };
}

export function convertTemperature(
  value: number,
  fromUnit: TemperatureUnit,
): ConversionResult {
  let celsius: number;

  switch (fromUnit) {
    case 'celsius':
      celsius = value;
      break;
    case 'fahrenheit':
      celsius = ((value - 32) * 5) / 9;
      break;
    case 'kelvin':
      celsius = value - 273.15;
      break;
  }

  // Clamp tiny floating-point rounding drift right at absolute zero
  if (celsius < ABSOLUTE_ZERO_C && Math.abs(celsius - ABSOLUTE_ZERO_C) < 1e-6) {
    celsius = ABSOLUTE_ZERO_C;
  }

  const fahrenheit = (celsius * 9) / 5 + 32;
  const kelvin = Math.max(0, celsius + 273.15);

  return {
    inputValue: value,
    inputUnit: fromUnit,
    celsius,
    fahrenheit,
    kelvin,
  };
}

export function formatTemperature(value: number, decimals = 2): string {
  const fixed = value.toFixed(decimals);
  // Normalize "-0", "-0.0", "-0.00" to positive zero
  const normalized = /^-[0]+(\.0+)?$/.test(fixed) ? fixed.slice(1) : fixed;
  return normalized.replace('-', '−');
}

export function getFormulaHint(
  fromUnit: TemperatureUnit,
  toUnit: TemperatureUnit,
): string {
  if (fromUnit === toUnit) return 'Selected input unit';
  if (fromUnit === 'celsius' && toUnit === 'fahrenheit') return '(°C × 9/5) + 32';
  if (fromUnit === 'celsius' && toUnit === 'kelvin') return '°C + 273.15';
  if (fromUnit === 'fahrenheit' && toUnit === 'celsius') return '(°F − 32) × 5/9';
  if (fromUnit === 'fahrenheit' && toUnit === 'kelvin') return '(°F − 32) × 5/9 + 273.15';
  if (fromUnit === 'kelvin' && toUnit === 'celsius') return 'K − 273.15';
  return '(K − 273.15) × 9/5 + 32';
}

export interface BenchmarkPreset {
  label: string;
  value: string;
  unit: TemperatureUnit;
}

export const BENCHMARK_PRESETS: BenchmarkPreset[] = [
  { label: 'Absolute Zero', value: '-273.15', unit: 'celsius' },
  { label: 'Water Freezes', value: '0', unit: 'celsius' },
  { label: 'Room Temp', value: '22', unit: 'celsius' },
  { label: 'Body Temp', value: '98.6', unit: 'fahrenheit' },
  { label: 'Water Boils', value: '100', unit: 'celsius' },
];
