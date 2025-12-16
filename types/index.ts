export interface User {
  id: string;
  email: string;
  fullName: string;
  createdAt: Date;
}

export interface Device {
  id: string;
  userId: string;
  deviceId: string;
  name: string;
  location: string;
  description?: string;
  signalStrength: number;
  status: 'available' | 'paired' | 'offline';
  pairedAt: Date;
  lastSeen: Date;
}

export interface SensorReading {
  id: string;
  deviceId: string;
  co2: number;
  so2: number;
  filterStatus: number;
  timestamp: Date;
}

export interface Alert {
  id: string;
  deviceId: string;
  type: 'co2_high' | 'so2_high' | 'spike' | 'filter_degradation' | 'device_offline';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  value?: number;
  threshold?: number;
  timestamp: Date;
  read: boolean;
}

export interface ThresholdSettings {
  co2Warning: number;
  co2Critical: number;
  so2Warning: number;
  so2Critical: number;
  filterWarning: number;
}

export interface UserSettings {
  userId: string;
  thresholds: ThresholdSettings;
  language: 'en' | 'fr' | 'ar';
  theme: 'light' | 'dark';
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export interface PredictionData {
  [x: string]: any;
  nextCo2Peak: {
    value: number;
    timestamp: Date;
    confidence: number;
  };
  nextSo2Peak: {
    value: number;
    timestamp: Date;
    confidence: number;
  };
  filterDegradation: {
    percentage: number;
    daysRemaining: number;
  };
}

export interface QRCodeData {
  deviceId: string;
  model: string;
  firmware: string;
  manufacturingDate: string;
}
