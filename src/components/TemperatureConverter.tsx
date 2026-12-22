import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, Check, Copy, RotateCcw } from 'lucide-react';
import {
  BENCHMARK_PRESETS,
  UNITS,
  UNIT_MAP,
  convertTemperature,
  formatTemperature,
  getFormulaHint,
  validateTemperatureInput,
  type ConversionResult,
  type TemperatureUnit,
  type ValidationError,
} from '../utils/temperature';
import { ThermometerScale } from './ThermometerScale';

const INITIAL_INPUT = '25';
const INITIAL_UNIT: TemperatureUnit = 'celsius';

export function TemperatureConverter() {
  const [rawInput, setRawInput] = useState<string>(INITIAL_INPUT);
  const [inputUnit, setInputUnit] = useState<TemperatureUnit>(INITIAL_UNIT);
  const [validationError, setValidationError] = useState<ValidationError | null>(null);
  const [result, setResult] = useState<ConversionResult | null>(() =>
    convertTemperature(Number(INITIAL_INPUT), INITIAL_UNIT),
  );
  const [copiedUnit, setCopiedUnit] = useState<TemperatureUnit | null>(null);

  const runValidationAndConvert = (valueText: string, unit: TemperatureUnit) => {
    const outcome = validateTemperatureInput(valueText, unit);
    if (!outcome.valid) {
      setValidationError(outcome.error);
      setResult(null);
      return false;
    }

    setValidationError(null);
    setResult(convertTemperature(outcome.value, unit));
    return true;
  };

  const handleInputChange = (nextValue: string) => {
    setRawInput(nextValue);

    // Real-time input validation feedback
    if (nextValue.trim() === '') {
      setValidationError(null);
      setResult(null);
      return;
    }

    const outcome = validateTemperatureInput(nextValue, inputUnit);
    if (!outcome.valid) {
      setValidationError(outcome.error);
      setResult(null);
    } else {
      setValidationError(null);
      setResult(convertTemperature(outcome.value, inputUnit));
    }
  };

  const handleUnitChange = (nextUnit: TemperatureUnit) => {
    setInputUnit(nextUnit);
    if (rawInput.trim() === '') {
      setValidationError(null);
      return;
    }
    runValidationAndConvert(rawInput, nextUnit);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runValidationAndConvert(rawInput, inputUnit);
  };

  const handlePreset = (presetValue: string, presetUnit: TemperatureUnit) => {
    setRawInput(presetValue);
    setInputUnit(presetUnit);
    runValidationAndConvert(presetValue, presetUnit);
  };

  const handleClear = () => {
    setRawInput('');
    setValidationError(null);
    setResult(null);
  };

  const handleCopy = async (unit: TemperatureUnit, formattedValue: string) => {
    const text = `${formattedValue} ${UNIT_MAP[unit].symbol}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedUnit(unit);
      window.setTimeout(() => setCopiedUnit((curr) => (curr === unit ? null : curr)), 1600);
    } catch {
      // Clipboard API unavailable in restricted contexts — silently ignore
    }
  };

  const hasResult = result !== null;
  const activeMeta = UNIT_MAP[inputUnit];

  const outputCards: {
    unit: TemperatureUnit;
    label: string;
    symbol: string;
    value: number;
  }[] = hasResult
    ? [
        { unit: 'celsius', label: 'Celsius', symbol: '°C', value: result.celsius },
        { unit: 'fahrenheit', label: 'Fahrenheit', symbol: '°F', value: result.fahrenheit },
        { unit: 'kelvin', label: 'Kelvin', symbol: 'K', value: result.kelvin },
      ]
    : [];

  return (
    <div className="w-full max-w-[760px] mx-auto flex flex-col gap-6">
      {/* Primary Converter Card */}
      <section
        aria-label="Temperature converter"
        className="w-full rounded-2xl border border-[#DDE2E8] bg-white p-6 sm:p-8 lg:p-10"
      >
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
          {/* Numeric Input */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label
                htmlFor="temperature-input"
                className="text-sm font-semibold text-[#111827]"
              >
                Temperature Value
              </label>
              <span className="text-xs text-[#6B7280] font-mono-tabular">
                Minimum: {activeMeta.absoluteZeroLabel}
              </span>
            </div>

            <div className="relative flex items-center">
              <input
                id="temperature-input"
                name="temperature"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                spellCheck={false}
                value={rawInput}
                onChange={(event) => handleInputChange(event.target.value)}
                placeholder={`e.g. ${activeMeta.example}`}
                aria-invalid={validationError !== null}
                aria-describedby={validationError ? 'temperature-error' : 'temperature-help'}
                className={`w-full min-h-[54px] pl-4 pr-16 py-3 font-mono-tabular text-xl sm:text-2xl font-medium rounded-xl border bg-[#F7F8FA] text-[#111827] placeholder:text-[#9CA3AF] focus:bg-white focus:outline-none focus:ring-2 transition-colors ${
                  validationError
                    ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                    : 'border-[#DDE2E8] focus:border-[#1D4ED8] focus:ring-[#1D4ED8]/20'
                }`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-4 font-mono-tabular text-base font-medium text-[#6B7280]"
              >
                {activeMeta.symbol}
              </span>
            </div>

            {validationError ? (
              <p
                id="temperature-error"
                role="alert"
                className="flex items-start gap-2 pt-1 text-sm text-[#B91C1C]"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{validationError.message}</span>
              </p>
            ) : (
              <p id="temperature-help" className="text-xs sm:text-[13px] text-[#6B7280]">
                Accepts positive, negative, and decimal values. Non-numeric text is rejected.
              </p>
            )}
          </div>

          {/* Input Unit Radio Selector */}
          <fieldset className="flex flex-col gap-2.5">
            <legend className="text-sm font-semibold text-[#111827]">
              Input Unit
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {UNITS.map((unit) => {
                const isSelected = unit.id === inputUnit;
                return (
                  <label
                    key={unit.id}
                    className={`flex items-center justify-between gap-2 min-h-[46px] px-4 py-2.5 rounded-lg border text-sm font-medium cursor-pointer transition-colors duration-150 focus-within:ring-2 focus-within:ring-[#1D4ED8] focus-within:ring-offset-1 ${
                      isSelected
                        ? 'bg-[#111827] text-white border-[#111827]'
                        : 'bg-[#F7F8FA] text-[#4B5563] border-[#DDE2E8] hover:text-[#111827] hover:border-[#9CA3AF]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="input-unit"
                      value={unit.id}
                      checked={isSelected}
                      onChange={() => handleUnitChange(unit.id)}
                      className="sr-only"
                    />
                    <span>{unit.label}</span>
                    <span
                      className={`font-mono-tabular text-xs ${
                        isSelected ? 'text-[#CBD5E1]' : 'text-[#6B7280]'
                      }`}
                    >
                      {unit.symbol}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Action Row: Explicit Convert Button + Clear */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <span>Convert Temperature</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 text-sm font-medium text-[#4B5563] bg-[#F7F8FA] hover:bg-[#EEF1F4] hover:text-[#111827] border border-[#DDE2E8] rounded-lg transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </form>

        {/* Quick Benchmark Presets */}
        <div className="mt-6 pt-5 border-t border-[#EEF1F4] flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="text-xs font-medium text-[#6B7280]">Quick values:</span>
          {BENCHMARK_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handlePreset(preset.value, preset.unit)}
              className="text-xs sm:text-[13px] font-medium text-[#4B5563] hover:text-[#1D4ED8] underline underline-offset-4 decoration-[#DDE2E8] hover:decoration-[#1D4ED8] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] rounded-sm"
            >
              {preset.label} ({preset.value.replace('-', '−')} {UNIT_MAP[preset.unit].symbol})
            </button>
          ))}
        </div>

        {/* Simultaneous Converted Results */}
        <div className="mt-8 pt-8 border-t border-[#DDE2E8]" aria-live="polite">
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <h2 className="font-display text-base font-semibold text-[#111827]">
              Converted Values
            </h2>
            {hasResult && (
              <span className="text-xs text-[#6B7280]">
                From {formatTemperature(result.inputValue, 2)} {UNIT_MAP[result.inputUnit].symbol}
              </span>
            )}
          </div>

          {hasResult ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                {outputCards.map((item) => {
                  const isSource = item.unit === result.inputUnit;
                  const formatted = formatTemperature(item.value, 2);
                  const isCopied = copiedUnit === item.unit;

                  return (
                    <div
                      key={item.unit}
                      className={`rounded-xl border p-4 sm:p-5 flex flex-col justify-between gap-4 ${
                        isSource
                          ? 'bg-[#F7F8FA] border-[#DDE2E8]'
                          : 'bg-white border-[#CBD5E1]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#6B7280]">
                          {item.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(item.unit, formatted)}
                          aria-label={`Copy ${formatted} ${item.symbol}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#6B7280] hover:text-[#1D4ED8] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] rounded-sm"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
                              <span className="text-[#1D4ED8]">Copied</span>
                            </>
                          ) : (
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>

                      <p className="font-mono-tabular text-2xl sm:text-[26px] font-medium tracking-tight text-[#111827] break-all">
                        {formatted}{' '}
                        <span className="text-base font-normal text-[#6B7280]">
                          {item.symbol}
                        </span>
                      </p>

                      <p className="text-[11px] font-mono-tabular text-[#6B7280] pt-2 border-t border-[#EEF1F4]">
                        {getFormulaHint(result.inputUnit, item.unit)}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6">
                <ThermometerScale celsius={result.celsius} />
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-[#DDE2E8] bg-[#F7F8FA] py-10 px-6 text-center">
              <p className="text-sm text-[#4B5563]">
                Enter a temperature above and select <span className="font-semibold text-[#111827]">Convert Temperature</span> to see Celsius, Fahrenheit, and Kelvin results.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Clean Conversion Formula Reference Strip */}
      <section
        aria-label="Conversion formulas"
        className="w-full rounded-xl border border-[#DDE2E8] bg-white px-6 py-5 sm:px-8"
      >
        <h2 className="text-xs font-semibold text-[#6B7280] mb-3">
          Standard Conversion Formulas
        </h2>
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-[13px]">
          <div className="flex flex-col gap-0.5">
            <dt className="text-[#6B7280]">Celsius to Fahrenheit</dt>
            <dd className="font-mono-tabular font-medium text-[#111827]">
              °F = (°C × 9/5) + 32
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-[#6B7280]">Fahrenheit to Celsius</dt>
            <dd className="font-mono-tabular font-medium text-[#111827]">
              °C = (°F − 32) × 5/9
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-[#6B7280]">Celsius to Kelvin</dt>
            <dd className="font-mono-tabular font-medium text-[#111827]">
              K = °C + 273.15
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
