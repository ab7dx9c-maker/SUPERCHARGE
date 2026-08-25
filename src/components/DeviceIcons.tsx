import React from 'react';
import { Watch, Headphones, Zap, Smartphone, Laptop, BatteryCharging, Battery, BatteryFull } from 'lucide-react';
import { DeviceCategory } from '../types';

interface DeviceIconProps {
  category: DeviceCategory;
  className?: string;
  isCharging?: boolean;
  level?: number;
}

export const DeviceIcon: React.FC<DeviceIconProps> = ({ category, className = "w-5 h-5" }) => {
  switch (category) {
    case 'watch':
      return <Watch className={className} />;
    case 'earbuds_left':
      return (
        <div className="relative inline-flex items-center justify-center">
          <Headphones className={className} />
          <span className="absolute -bottom-1 -left-1 text-[8px] font-bold bg-zinc-800 text-white rounded px-0.5 leading-none">
            L
          </span>
        </div>
      );
    case 'earbuds_right':
      return (
        <div className="relative inline-flex items-center justify-center">
          <Headphones className={className} />
          <span className="absolute -bottom-1 -right-1 text-[8px] font-bold bg-zinc-800 text-white rounded px-0.5 leading-none">
            R
          </span>
        </div>
      );
    case 'earbuds_case':
      return (
        <div className="relative inline-flex items-center justify-center">
          <div className="w-5 h-4 rounded-md border-2 border-current flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-current"></div>
          </div>
        </div>
      );
    case 'laptop':
      return (
        <div className="relative inline-flex items-center justify-center">
          <Laptop className={className} />
        </div>
      );
    case 'phone':
    default:
      return <Smartphone className={className} />;
  }
};

export const BatteryIndicatorIcon: React.FC<{ level: number; isCharging: boolean; className?: string }> = ({
  level,
  isCharging,
  className = "w-4 h-4"
}) => {
  if (isCharging) {
    return <Zap className={`${className} fill-current animate-pulse`} />;
  }
  if (level >= 98) {
    return <BatteryFull className={className} />;
  }
  if (level > 20) {
    return <BatteryCharging className={className} />;
  }
  return <Battery className={className} />;
};
