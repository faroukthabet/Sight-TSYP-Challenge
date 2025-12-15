import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ReactNode } from 'react';
import type { Device, SensorReading, Alert, UserSettings, PredictionData } from '@/types';
import { sendLocalNotification, registerForPushNotificationsAsync } from '@/utils/notifications';

import type { ThresholdSettings } from '@/types';

export interface DeviceSettings {
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  language: string;
  theme: string;
  thresholds: ThresholdSettings;
}

export interface DeviceContextValue {
  devices: Device[];
  selectedDevice: Device | null;
  setSelectedDevice: (device: Device | null) => void;
  sensorReadings: Record<string, SensorReading[]>;
  predictions: Record<string, PredictionData>;
  isLoading: boolean;
  addDevice: (device: Omit<Device, 'id' | 'pairedAt' | 'lastSeen'>) => Promise<void>;
  removeDevice: (deviceId: string) => Promise<void>;
  updateDevice: (deviceId: string, updates: Partial<Device>) => Promise<void>;
  selectDevice: (deviceId: string | null) => void;
  fetchSensorReadings: (deviceId: string) => Promise<void>;
  updateSettings: (updates: Partial<UserSettings>) => Promise<void>;
  markAlertAsRead: (alertId: string) => void;
  clearAllAlerts: () => void;
}

const DEVICES_KEY = '@ecoguard_devices';
const SETTINGS_KEY = '@ecoguard_settings';
const ALERTS_KEY = '@ecoguard_alerts';

const DEFAULT_SETTINGS: UserSettings = {
  userId: '',
  thresholds: {
    co2Warning: 100000,      // Updated to 100,000 ppm
    co2Critical: 150000,     // Updated to 150,000 ppm
    so2Warning: 1000,        // Updated to 1,000 mg/Nm³
    so2Critical: 2000,       // Updated to 2,000 mg/Nm³
    filterWarning: 30,
  },
  language: 'en',
  theme: 'light',
  notificationsEnabled: true,
  soundEnabled: true,
  vibrationEnabled: true,
};

// Updated to generate CO2: 50,000-160,000 ppm and SO2: 200-2,200 mg/Nm³
const generateMockSensorReadings = (deviceId: string, count: number = 20): SensorReading[] => {
  const readings: SensorReading[] = [];
  const now = Date.now();
  
  for (let i = count - 1; i >= 0; i--) {
    // CO2: Range 50,000 - 160,000 ppm with wave pattern
    const co2Base = 105000; // Center around 105k
    const co2Variation = Math.random() * 55000; // ±27.5k variation
    const co2Wave = Math.sin(i / 3) * 20000; // Wave pattern
    const co2 = co2Base + co2Variation + co2Wave;
    
    // SO2: Range 200 - 2,200 mg/Nm³ with wave pattern
    const so2Base = 1200; // Center around 1200
    const so2Variation = Math.random() * 1000; // ±500 variation
    const so2Wave = Math.sin(i / 2) * 400; // Wave pattern
    const so2 = so2Base + so2Variation + so2Wave;
    
    readings.push({
      id: `${deviceId}-${i}`,
      deviceId,
      co2: Math.max(50000, Math.min(160000, co2)), // Clamp between 50k-160k
      so2: Math.max(200, Math.min(2200, so2)),     // Clamp between 200-2200
      filterStatus: 100 - (i * 2) - Math.random() * 10,
      timestamp: new Date(now - i * 5 * 60 * 1000),
    });
  }
  
  return readings;
};

const generateMockPrediction = (): PredictionData => ({
  nextCo2Peak: {
    value: 145000,  // Updated to realistic value in new range
    timestamp: new Date(Date.now() + 2 * 60 * 60 * 1000),
    confidence: 0.85,
  },
  nextSo2Peak: {
    value: 1850,    // Updated to realistic value in new range
    timestamp: new Date(Date.now() + 3 * 60 * 60 * 1000),
    confidence: 0.78,
  },
  filterDegradation: {
    percentage: 35,
    daysRemaining: 12,
  },
});

const DeviceContext = createContext<DeviceContextValue | undefined>(undefined);

export function DeviceProvider({ children }: { children: ReactNode }) {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [sensorReadings, setSensorReadings] = useState<Record<string, SensorReading[]>>({});
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [predictions, setPredictions] = useState<Record<string, PredictionData>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(false);

  useEffect(() => {
    loadData();
    setupNotifications();
  }, []);

  const setupNotifications = async () => {
    const granted = await registerForPushNotificationsAsync();
    setNotificationsEnabled(granted || false);
  };

  const checkThresholds = useCallback((reading: SensorReading) => {
    const newAlerts: Alert[] = [];

    // Check CO2 thresholds (now using 150,000 ppm as critical)
    if (reading.co2 >= settings.thresholds.co2Critical) {
      const alert: Alert = {
        id: `alert-${Date.now()}-co2`,
        deviceId: reading.deviceId,
        type: 'co2_high',
        severity: 'critical',
        message: `CRITICAL: CO₂ limit exceeded: ${reading.co2.toFixed(0)} ppm`,
        value: reading.co2,
        threshold: settings.thresholds.co2Critical,
        timestamp: new Date(),
        read: false,
      };
      newAlerts.push(alert);

      // Send push notification for critical CO2
      if (notificationsEnabled && settings.notificationsEnabled) {
        sendLocalNotification(
          '🚨 Critical CO₂ Alert',
          `CO₂ level at ${reading.co2.toFixed(0)} ppm exceeds limit!`,
          { alertId: alert.id, type: 'co2_critical' }
        );
      }
    } else if (reading.co2 >= settings.thresholds.co2Warning) {
      const alert: Alert = {
        id: `alert-${Date.now()}-co2-warning`,
        deviceId: reading.deviceId,
        type: 'co2_high',
        severity: 'medium',
        message: `Warning: High CO₂ level: ${reading.co2.toFixed(0)} ppm`,
        value: reading.co2,
        threshold: settings.thresholds.co2Warning,
        timestamp: new Date(),
        read: false,
      };
      newAlerts.push(alert);

      // Send push notification for warning CO2
      if (notificationsEnabled && settings.notificationsEnabled) {
        sendLocalNotification(
          '⚠️ CO₂ Warning',
          `CO₂ level at ${reading.co2.toFixed(0)} ppm approaching limit`,
          { alertId: alert.id, type: 'co2_warning' }
        );
      }
    }

    // Check SO2 thresholds (now using 2,000 mg/Nm³ as critical)
    if (reading.so2 >= settings.thresholds.so2Critical) {
      const alert: Alert = {
        id: `alert-${Date.now()}-so2`,
        deviceId: reading.deviceId,
        type: 'so2_high',
        severity: 'critical',
        message: `CRITICAL: SO₂ limit exceeded: ${reading.so2.toFixed(0)} mg/Nm³`,
        value: reading.so2,
        threshold: settings.thresholds.so2Critical,
        timestamp: new Date(),
        read: false,
      };
      newAlerts.push(alert);

      // Send push notification for critical SO2
      if (notificationsEnabled && settings.notificationsEnabled) {
        sendLocalNotification(
          '🚨 Critical SO₂ Alert',
          `SO₂ level at ${reading.so2.toFixed(0)} mg/Nm³ exceeds limit!`,
          { alertId: alert.id, type: 'so2_critical' }
        );
      }
    } else if (reading.so2 >= settings.thresholds.so2Warning) {
      const alert: Alert = {
        id: `alert-${Date.now()}-so2-warning`,
        deviceId: reading.deviceId,
        type: 'so2_high',
        severity: 'medium',
        message: `Warning: Elevated SO₂ level: ${reading.so2.toFixed(0)} mg/Nm³`,
        value: reading.so2,
        threshold: settings.thresholds.so2Warning,
        timestamp: new Date(),
        read: false,
      };
      newAlerts.push(alert);

      // Send push notification for warning SO2
      if (notificationsEnabled && settings.notificationsEnabled) {
        sendLocalNotification(
          '⚠️ SO₂ Warning',
          `SO₂ level at ${reading.so2.toFixed(0)} mg/Nm³ approaching limit`,
          { alertId: alert.id, type: 'so2_warning' }
        );
      }
    }

    if (newAlerts.length > 0) {
      setAlerts((prev: Alert[]) => {
        const updated: Alert[] = [...newAlerts, ...prev];
        AsyncStorage.setItem(ALERTS_KEY, JSON.stringify(updated));
        return updated;
      });
    }
  }, [settings, notificationsEnabled]);

  const simulateRealtimeData = useCallback((deviceId: string) => {
    setSensorReadings((prev: Record<string, SensorReading[]>) => {
      const existingReadings: SensorReading[] = prev[deviceId] || [];
      const lastReading = existingReadings[existingReadings.length - 1];
      
      // Realtime updates with correct ranges
      const co2Change = (Math.random() - 0.5) * 5000; // ±2500 variation
      const so2Change = (Math.random() - 0.5) * 100;  // ±50 variation
      
      const newReading: SensorReading = {
        id: `${deviceId}-${Date.now()}`,
        deviceId,
        co2: lastReading 
          ? Math.max(50000, Math.min(160000, lastReading.co2 + co2Change)) 
          : 100000,
        so2: lastReading 
          ? Math.max(200, Math.min(2200, lastReading.so2 + so2Change)) 
          : 1000,
        filterStatus: lastReading ? Math.max(0, lastReading.filterStatus - 0.1) : 70,
        timestamp: new Date(),
      };
      
      const updatedReadings = [...existingReadings, newReading].slice(-50);
      
      checkThresholds(newReading);
      
      return { ...prev, [deviceId]: updatedReadings };
    });
  }, [checkThresholds]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (selectedDevice) {
        simulateRealtimeData(selectedDevice.id);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [selectedDevice, simulateRealtimeData]);

  const loadData = async () => {
    try {
      const [devicesJson, settingsJson, alertsJson] = await Promise.all([
        AsyncStorage.getItem(DEVICES_KEY),
        AsyncStorage.getItem(SETTINGS_KEY),
        AsyncStorage.getItem(ALERTS_KEY),
      ]);

      if (devicesJson) {
        const loadedDevices: Device[] = JSON.parse(devicesJson);
        setDevices(loadedDevices);
        
        if (loadedDevices.length > 0) {
          setSelectedDevice(loadedDevices[0]);
          const readings = generateMockSensorReadings(loadedDevices[0].id);
          setSensorReadings({ [loadedDevices[0].id]: readings });
          setPredictions({ [loadedDevices[0].id]: generateMockPrediction() });
        }
      }

      if (settingsJson) {
        setSettings(JSON.parse(settingsJson));
      }

      if (alertsJson) {
        setAlerts(JSON.parse(alertsJson));
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addDevice = async (deviceData: Omit<Device, 'id' | 'pairedAt' | 'lastSeen'>) => {
    const newDevice: Device = {
      ...deviceData,
      id: Math.random().toString(36).substring(7),
      pairedAt: new Date(),
      lastSeen: new Date(),
    };

    const updatedDevices = [...devices, newDevice];
    setDevices(updatedDevices);
    setSelectedDevice(newDevice);
    
    const readings = generateMockSensorReadings(newDevice.id);
    setSensorReadings((prev: Record<string, SensorReading[]>) => ({ ...prev, [newDevice.id]: readings }));
    setPredictions((prev: Record<string, PredictionData>) => ({ ...prev, [newDevice.id]: generateMockPrediction() }));
    
    await AsyncStorage.setItem(DEVICES_KEY, JSON.stringify(updatedDevices));
  };

  const removeDevice = async (deviceId: string) => {
    const updatedDevices = devices.filter((d: Device) => d.id !== deviceId);
    setDevices(updatedDevices);
    
    if (selectedDevice?.id === deviceId) {
      setSelectedDevice(updatedDevices[0] || null);
    }
    
    await AsyncStorage.setItem(DEVICES_KEY, JSON.stringify(updatedDevices));
  };

  const updateDevice = async (deviceId: string, updates: Partial<Device>) => {
    const updatedDevices = devices.map((d: Device) => 
      d.id === deviceId ? { ...d, ...updates } : d
    );
    setDevices(updatedDevices);
    
    if (selectedDevice?.id === deviceId) {
      setSelectedDevice({ ...selectedDevice, ...updates });
    }
    
    await AsyncStorage.setItem(DEVICES_KEY, JSON.stringify(updatedDevices));
  };

  const selectDevice = useCallback((deviceId: string | null) => {
    if (!deviceId) {
      setSelectedDevice(null);
      return;
    }
    
    const device = devices.find((d: Device) => d.id === deviceId);
    if (device) {
      setSelectedDevice(device);
      
      if (!sensorReadings[deviceId]) {
        const readings = generateMockSensorReadings(deviceId);
        setSensorReadings((prev: Record<string, SensorReading[]>) => ({ ...prev, [deviceId]: readings }));
      }
      
      if (!predictions[deviceId]) {
        setPredictions((prev: Record<string, PredictionData>) => ({ ...prev, [deviceId]: generateMockPrediction() }));
      }
    }
  }, [devices, sensorReadings, predictions]);

  const fetchSensorReadings = async (deviceId: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const readings = generateMockSensorReadings(deviceId, 50);
    setSensorReadings((prev: Record<string, SensorReading[]>) => ({ ...prev, [deviceId]: readings }));
  };

  const updateSettings = async (updates: Partial<UserSettings>) => {
    const updatedSettings = { ...settings, ...updates };
    setSettings(updatedSettings);
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updatedSettings));
  };

  const markAlertAsRead = (alertId: string) => {
    setAlerts((prev: Alert[]) => {
      const updated = prev.map(a => a.id === alertId ? { ...a, read: true } : a);
      AsyncStorage.setItem(ALERTS_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const clearAllAlerts = () => {
    setAlerts([]);
    AsyncStorage.removeItem(ALERTS_KEY);
  };

  return (
    <DeviceContext.Provider value={{
      devices,
      selectedDevice,
      setSelectedDevice,
      sensorReadings,
      predictions,
      isLoading,
      addDevice,
      removeDevice,
      updateDevice,
      selectDevice,
      fetchSensorReadings,
      updateSettings,
      markAlertAsRead,
      clearAllAlerts,
    }}>
      {children}
    </DeviceContext.Provider>
  );
}

export function useDevices() {
  const ctx = useContext(DeviceContext);
  if (!ctx) throw new Error('useDevices must be used within DeviceProvider');
  return ctx;
}