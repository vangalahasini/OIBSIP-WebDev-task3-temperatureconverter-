import { ABSOLUTE_ZERO_C, formatTemperature } from '../utils/temperature';

interface ThermometerScaleProps {
  celsius: number;
}

const SCALE_MIN = ABSOLUTE_ZERO_C; // -273.15 °C
const SCALE_MAX = 150; // +150 °C

const MARKERS = [
  { label: 'Abs. Zero', tempC: -273.15, sub: '−273 °C' },
  { label: 'Freezing', tempC: 0, sub: '0 °C' },
  { label: 'Body', tempC: 37, sub: '37 °C' },
  { label: 'Boiling', tempC: 100, sub: '100 °C' },
];

function toPercent(tempC: number): number {
  const ratio = (tempC - SCALE_MIN) / (SCALE_MAX - SCALE_MIN);
  return Math.max(0, Math.min(100, ratio * 100));
}

export function ThermometerScale({ celsius }: ThermometerScaleProps) {
  const percent = toPercent(celsius);
  const isAboveMax = celsius > SCALE_MAX;

  const zoneLabel =
    celsius <= -273.14
      ? 'Absolute zero'
      : celsius < 0
        ? 'Below freezing'
        : celsius < 18
          ? 'Cold to cool'
          : celsius <= 26
            ? 'Comfortable room range'
            : celsius <= 40
              ? 'Warm to body temperature'
              : celsius < 100
                ? 'Hot liquid range'
                : 'At or above boiling point';

  return (
    <div className="pt-6 border-t border-[#EEF1F4]">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <span className="text-sm font-medium text-[#111827]">Reference Scale</span>
        <span className="text-xs sm:text-[13px] text-[#6B7280]">
          {zoneLabel}
          {isAboveMax ? ` · Above ${SCALE_MAX} °C scale cap` : ''}
        </span>
      </div>

      {/* Horizontal visual track */}
      <div className="relative pt-3 pb-1">
        <div className="relative h-2 w-full rounded-full bg-[#EEF1F4] overflow-hidden">
          <div
            style={{ width: `${percent}%` }}
            className="h-full rounded-full bg-[#1D4ED8] transition-[width] duration-200 ease-out"
          />
        </div>

        {/* Indicator knob */}
        <div
          style={{ left: `${percent}%` }}
          aria-hidden="true"
          className="absolute top-[7px] -translate-x-1/2 w-4 h-4 rounded-full bg-white border-[2.5px] border-[#1D4ED8] shadow-xs transition-[left] duration-200 ease-out"
        />

        {/* Benchmark labels row */}
        <div className="relative h-10 mt-3 hidden sm:block">
          {MARKERS.map((marker) => {
            const pos = toPercent(marker.tempC);
            const alignment =
              pos < 8
                ? 'translate-x-0 text-left'
                : pos > 92
                  ? '-translate-x-full text-right'
                  : '-translate-x-1/2 text-center';
            return (
              <div
                key={marker.label}
                style={{ left: `${pos}%` }}
                className={`absolute top-0 whitespace-nowrap ${alignment}`}
              >
                <p className="text-[11px] font-medium text-[#4B5563]">{marker.label}</p>
                <p className="font-mono-tabular text-[11px] text-[#6B7280]">{marker.sub}</p>
              </div>
            );
          })}
        </div>

        {/* Compact mobile legend */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-3 sm:hidden text-xs text-[#6B7280]">
          {MARKERS.map((marker) => (
            <div key={marker.label} className="flex items-center justify-between">
              <span>{marker.label}</span>
              <span className="font-mono-tabular">{marker.sub}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-2 text-xs text-[#6B7280] font-mono-tabular">
        Current position: {formatTemperature(celsius, 2)} °C
      </p>
    </div>
  );
}
