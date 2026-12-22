/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TemperatureConverter } from './components/TemperatureConverter';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#111827]">
      <header className="w-full pt-12 pb-6 sm:pt-16 sm:pb-8 px-5 sm:px-8 text-center">
        <div className="max-w-[760px] mx-auto flex flex-col items-center gap-2.5">
          <p className="text-sm font-medium text-[#1D4ED8]">TempScale</p>
          <h1 className="font-display font-bold tracking-[-0.03em] leading-[1.1] text-[#111827] text-balance text-[clamp(2rem,4vw,3rem)]">
            Temperature Converter
          </h1>
          <p className="text-sm sm:text-base leading-[1.6] text-[#4B5563] max-w-[46ch]">
            Convert between Celsius, Fahrenheit, and Kelvin simultaneously with live input checks
            and absolute zero validation.
          </p>
        </div>
      </header>

      <main className="flex-1 w-full px-5 sm:px-8 pb-16 sm:pb-20">
        <TemperatureConverter />
      </main>

      <footer className="w-full border-t border-[#DDE2E8] bg-white py-6 px-5 sm:px-8 text-center">
        <p className="text-xs text-[#6B7280]">
          TempScale · Precision unit conversion across °C, °F, and K
        </p>
      </footer>
    </div>
  );
}
