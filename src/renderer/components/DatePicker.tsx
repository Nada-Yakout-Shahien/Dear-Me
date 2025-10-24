import React from 'react';
import { Calendar } from 'lucide-react';

interface DatePickerProps {
  value: string;
  onChange: (date: string) => void;
  min?: string;
  max?: string;
}

export function DatePicker({ value, onChange, min, max }: DatePickerProps) {
  return (
    <div className="relative">
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        min={min}
        max={max}
        className="w-full px-4 py-3 pl-10 border-2 border-pastel-purple rounded-xl focus:outline-none focus:ring-4 focus:ring-pastel-purple focus:ring-opacity-30"
        required
      />
      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-pastel-purple w-5 h-5 pointer-events-none" />
    </div>
  );
}
