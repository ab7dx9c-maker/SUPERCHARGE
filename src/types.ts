export type DeviceCategory = 'watch' | 'earbuds_left' | 'earbuds_right' | 'earbuds_case' | 'phone' | 'laptop';

export type ChargingStatus = 'charging' | 'discharging' | 'full' | 'plugged_idle';

export interface DeviceBattery {
  id: DeviceCategory | string;
  name: string;
  category: DeviceCategory;
  level: number; // 0 - 100
  isCharging: boolean;
  chargingRate: number; // % increase per tick
  wattage: number; // e.g. 5W, 15W, 25W, 65W, 100W
  healthPercentage: number; // e.g. 98%
  temperatureC: number; // e.g. 29°C
  timeRemainingMins: number; // estimated minutes to target %
  lastFullChargeTime?: string;
  iconType: 'watch' | 'earbuds_l' | 'earbuds_r' | 'earbuds_case' | 'phone' | 'laptop';
  // Laptop & Advanced Device Specifics
  brand?: string; // e.g. 'Lenovo', 'Honor', 'Apple', 'Samsung'
  model?: string; // e.g. 'ThinkPad X1 Carbon Gen 12', 'Honor Watch GS 3'
  chargerType?: string; // e.g. '65W RapidCharge USB-C', '135W Slim Tip'
  voltageV?: number; // e.g. 20.0V
  cycleCount?: number; // e.g. 42
  conservationMode?: boolean; // Stop at 80% to protect battery health (Lenovo Vantage)
  customAlertThresholds?: number[]; // [20, 50, 80, 100]
  location?: DeviceLocation;
}

export interface DeviceLocation {
  lat: number;
  lng: number;
  placeName: string;
  city: string;
  lastSeenTime: string;
  rssi: number; // Signal strength in dBm (e.g. -42 dBm strong, -85 dBm weak)
  distanceMeters: number; // Estimated distance in meters
  status: 'nearby' | 'connected' | 'in_range' | 'offline';
  batteryLevelAtLocation?: number;
}

export interface SystemSettingsConfig {
  theme: 'dark' | 'light' | 'system';
  refreshRate120Hz: boolean;
  hardwareAcceleration: boolean;
  lowPowerRamOptimization: boolean;
  hapticFeedback: boolean;
  audioVolume: number; // 0 - 100
  autoSyncIntervalSec: number; // 5, 10, 30, 60
  radarScanActive: boolean;
  // Response rate / latency delay factor (0% = instant zero-lag response, 0ms latency)
  responseRatePercent: number; // 0 - 100%
  // Android Target Version & Compatibility (Android 14, 15, 16, 17)
  androidTargetVersion: '14' | '15' | '16' | '17';
  // Android APK Persistent Pinning Features
  persistentNotificationPinned: boolean;
  homeWidgetPinned: boolean;
  appScreenPinningActive: boolean;
  quickSettingsTilePinned: boolean;
  ambientAodPinning: boolean;
}

export type OSMode = 'iphone' | 'android';
export type ScreenViewMode = 'home' | 'lockscreen' | 'aod';
export type ThemeMode = 'dark' | 'light';

export type WidgetType = 
  | 'ring_cluster' 
  | 'modular_bars' 
  | 'compact_pill' 
  | 'material_you_shapes' 
  | 'radial_dial' 
  | 'lockscreen_complication' 
  | 'dynamic_capsule'
  | 'glass_acrylic_slab';

export type WidgetShape = 
  | 'squircle' 
  | 'pill' 
  | 'organic_petal' 
  | 'sharp_card' 
  | 'circular' 
  | 'floating_glass';

export type ColorThemePreset = 
  | 'emerald_neon' 
  | 'material_peach' 
  | 'material_sage' 
  | 'ocean_cyan' 
  | 'sunset_amber' 
  | 'cyber_lime' 
  | 'titanium_dark' 
  | 'pure_mono' 
  | 'frosted_glass' 
  | 'custom';

export interface WidgetCustomization {
  type: WidgetType;
  shape: WidgetShape;
  colorPreset: ColorThemePreset;
  customAccentColor: string;
  customBgColor: string;
  glassmorphism: boolean;
  glassRefractionIntensity?: 'subtle' | 'vivid' | 'frosted';
  showPercentages: boolean;
  showTimeRemaining: boolean;
  showWattage: boolean;
  showGlowOnFull: boolean;
  size: 'small' | 'medium' | 'large' | 'lockscreen';
  enabledDevices: Record<DeviceCategory, boolean>;
  borderThickness: 'none' | 'thin' | 'bold';
  accentGlow: boolean;
}

export type AlertVisualCueType = 
  | 'dynamic_island_expand' 
  | 'neon_ring_pulse' 
  | 'screen_edge_halo' 
  | 'confetti_burst' 
  | 'full_charging_sheet'
  | 'glass_acrylic_banner';

export interface BatteryThresholdAlert {
  id: string;
  deviceCategory: DeviceCategory;
  percentage: number; // e.g., 20, 50, 80, 100
  enabled: boolean;
  label?: string; // e.g. "20% Low Battery Warning", "50% Mid Charge", "80% Battery Health Limit", "100% Full Charge"
  soundTone?: 'crystal_bell' | 'modern_pulse' | 'zen_chord' | 'digital_beep' | 'none';
  customColor?: string;
  hasTriggered?: boolean;
}

export interface FullChargeAlertConfig {
  notificationsEnabled: boolean; // Master toggle
  browserWebNotifications: boolean;
  visualCue: AlertVisualCueType;
  soundEnabled: boolean;
  soundTone: 'crystal_bell' | 'modern_pulse' | 'zen_chord' | 'digital_beep';
  vibrateHaptic: boolean;
  autoDismissSecs: number;
  backgroundMonitoring: boolean;
  backgroundIntervalSecs: number;
  thresholds: BatteryThresholdAlert[];
}

export interface ActiveAlertCue {
  id: string;
  deviceCategory: DeviceCategory;
  deviceName: string;
  percentage: number;
  title: string;
  message: string;
  timestamp: string;
  cueType: AlertVisualCueType;
  is100Percent: boolean;
}

export interface ChargingEventLog {
  id: string;
  timestamp: string;
  deviceName: string;
  deviceCategory: DeviceCategory;
  eventType: 'started_charging' | 'reached_100' | 'reached_threshold' | 'unplugged' | 'low_battery' | 'device_linked';
  level: number;
  thresholdPercentage?: number;
  note?: string;
}
