import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity, FlatList, AppState } from 'react-native';
import { useRouter } from 'expo-router';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { LineChart } from 'react-native-chart-kit';
import { Gauge, TrendingUp, Filter, Factory, ChevronLeft, ChevronRight } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useDevices } from '@/contexts/DeviceContext';

const { width } = Dimensions.get('window');

// Helper function to filter readings by time range
const filterByTimeRange = (readings: any[], hours: number) => {
  const now = new Date().getTime();
  const timeAgo = now - (hours * 60 * 60 * 1000);
  
  return readings.filter(reading => {
    const readingTime = new Date(reading.timestamp).getTime();
    return readingTime >= timeAgo && readingTime <= now;
  });
};

// Helper function to intelligently sample data for smooth charts (20 points with bezier smoothness)
const intelligentSample = (readings: any[], targetPoints: number = 20) => {
  if (readings.length <= targetPoints) {
    return readings;
  }
  
  const sampled = [];
  const step = readings.length / targetPoints;
  
  for (let i = 0; i < targetPoints; i++) {
    const index = Math.floor(i * step);
    sampled.push(readings[index]);
  }
  
  // Always include the very last reading to show current state
  if (sampled[sampled.length - 1] !== readings[readings.length - 1]) {
    sampled[sampled.length - 1] = readings[readings.length - 1];
  }
  
  return sampled;
};

export default function DashboardScreen() {
  const router = useRouter();
  const { devices, selectedDevice, sensorReadings, predictions, setSelectedDevice } = useDevices();
  const [currentReading, setCurrentReading] = useState({ co2: 0, so2: 0, filterStatus: 0 });
  const [showDeviceList, setShowDeviceList] = useState(false);
  const [chartSnapshot, setChartSnapshot] = useState<any[]>([]);
  const [timeRange, setTimeRange] = useState<1 | 6 | 24>(24); // Hours
  const [lastChartUpdate, setLastChartUpdate] = useState<Date | null>(null);
  const chartIntervalRef = React.useRef<NodeJS.Timeout | null>(null);

  // Helper function to get chart data
  const getChartData = useCallback(() => {
    if (!selectedDevice) return [];
    const allReadings = sensorReadings[selectedDevice.id] || [];
    const filteredReadings = filterByTimeRange(allReadings, timeRange);
    return intelligentSample(filteredReadings, 20);
  }, [selectedDevice, sensorReadings, timeRange]);

  // Update chart snapshot every 5 minutes (300000ms) with AppState handling
  useEffect(() => {
    // Initial chart load
    setChartSnapshot(getChartData());
    setLastChartUpdate(new Date());

    // Function to update chart
    const updateChart = () => {
      setChartSnapshot(getChartData());
      setLastChartUpdate(new Date());
    };

    // Set up 5-minute interval for chart updates
    chartIntervalRef.current = setInterval(updateChart, 300000) as unknown as NodeJS.Timeout; // 5 minutes = 300000ms

    // Listen to app state changes to pause/resume updates
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        // App came to foreground - resume updates
        if (chartIntervalRef.current) {
          clearInterval(chartIntervalRef.current);
        }
        updateChart(); // Update immediately
        chartIntervalRef.current = setInterval(updateChart, 300000) as unknown as NodeJS.Timeout;
      } else if (nextAppState === 'background' || nextAppState === 'inactive') {
        // App went to background - pause updates
        if (chartIntervalRef.current) {
          clearInterval(chartIntervalRef.current);
          chartIntervalRef.current = null;
        }
      }
    });

    return () => {
      if (chartIntervalRef.current) {
        clearInterval(chartIntervalRef.current);
      }
      subscription.remove();
    };
  }, [getChartData]);

  // Get latest reading for real-time display (updates with every new reading)
  const latestReading = useMemo(() => {
    if (!selectedDevice) return null;
    const allReadings = sensorReadings[selectedDevice.id] || [];
    return allReadings.length > 0 ? allReadings[allReadings.length - 1] : null;
  }, [selectedDevice, sensorReadings]);

  // Update current reading display in real-time
  useEffect(() => {
    if (latestReading) {
      setCurrentReading({
        co2: latestReading.co2,
        so2: latestReading.so2,
        filterStatus: latestReading.filterStatus,
      });
    }
  }, [latestReading]);

  const prediction = selectedDevice ? predictions[selectedDevice.id] : null;
  if (devices.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        {/* Welcome text in top left */}
        <View style={styles.welcomeHeader}>
          <Text style={styles.emptyWelcome}>Welcome !</Text>
        </View>

        {/* Back Button in top right - Goes back since no devices */}
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ChevronLeft size={30} color={Colors.blue} />
        </TouchableOpacity>

        {/* Main Content */}
        <View style={styles.emptyContent}>
          <Text style={styles.emptyTitle}>No Device Available</Text>
          <Text style={styles.emptySubtitle}>Please scan a device&apos;s QR code to view its dashboard</Text>
        </View>
      </View>
    );
  }

  // Always show device list first when user has devices
  if (showDeviceList || !selectedDevice) {
    return (
      <View style={styles.deviceListContainer}>
        {/* Header */}
        <View style={styles.deviceListHeader}>
          <Text style={styles.deviceListTitle}>Select a Device</Text>
        </View>

        <Text style={styles.deviceListSubtitle}>Choose a device to view its dashboard</Text>

        {/* Device List */}
        <FlatList
          data={devices}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.deviceListContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.deviceCard,
                selectedDevice?.id === item.id && styles.deviceCardSelected
              ]}
              onPress={() => {
                setSelectedDevice(item);
                setShowDeviceList(false);
              }}
              activeOpacity={0.7}
            >
              <View style={styles.deviceCardContent}>
                <View style={styles.deviceInfo}>
                  <View style={styles.deviceIconContainer}>
                    <Factory size={20} color={Colors.blue} />
                  </View>
                  <View style={styles.deviceTextContainer}>
                    <Text style={styles.deviceName}>{item.name}</Text>
                    <Text style={styles.deviceLocation}>{item.location}</Text>
                    <Text style={styles.deviceStatus}>
                      Status: <Text style={[styles.statusText, 
                        item.status === 'paired' || item.status === 'available' ? styles.statusActive : 
                        styles.statusInactive
                      ]}>
                        {item.status === 'paired' ? 'Online' : item.status}
                      </Text>
                    </Text>
                  </View>
                </View>
                <ChevronRight size={20} color={Colors.gray} />
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.noDevicesContainer}>
              <Factory size={60} color={Colors.gray} />
              <Text style={styles.noDevicesText}>No devices found</Text>
            </View>
          }
        />
      </View>
    );
  }

  // Main Dashboard with selected device
  const co2Data = chartSnapshot.map(r => r.co2);
  const so2Data = chartSnapshot.map(r => r.so2);

  // Generate time labels showing: time from 24h ago, two intermediate times, and "Now"
  const generateTimeLabels = () => {
    if (chartSnapshot.length === 0) return [];
    
    const labels = chartSnapshot.map((reading, index) => {
      const readingTime = new Date(reading.timestamp);
      const hours = readingTime.getHours().toString().padStart(2, '0');
      const minutes = readingTime.getMinutes().toString().padStart(2, '0');
      
      if (index === 0) {
        // First point - show exact time from 24h ago
        return `${hours}:${minutes}`;
      } else if (index === Math.floor(chartSnapshot.length * 0.33)) {
        // First intermediate mark (33%)
        return `${hours}:${minutes}`;
      } else if (index === Math.floor(chartSnapshot.length * 0.67)) {
        // Second intermediate mark (67%)
        return `${hours}:${minutes}`;
      } else if (index === chartSnapshot.length - 1) {
        // Last point - show "Now"
        return 'Now';
      }
      return ''; // Empty labels for other points
    });
    
    return labels;
  };

  const timeLabels = generateTimeLabels();

  // Create limit line arrays matching the data length
  const co2LimitLine = Array(co2Data.length).fill(150000);
  const so2LimitLine = Array(so2Data.length).fill(2000);

  // CO₂ Chart Config (Yellow theme) - Range: 50000-150000 ppm
  const co2ChartConfig = {
    backgroundColor: '#1a2332',
    backgroundGradientFrom: '#1a2332',
    backgroundGradientTo: '#1a2332',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(255, 215, 77, ${opacity})`, // Yellow line
    labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity * 0.7})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: '#FFD74D',
      fill: '#1a2332'
    },
    propsForBackgroundLines: {
      strokeDasharray: '', // solid line
      stroke: 'rgba(255, 215, 77, 0.3)', // Yellow grid
      strokeWidth: 1
    }
  };

  // SO₂ Chart Config (Cyan theme) - Range: 200-2000 mg/Nm³
  const so2ChartConfig = {
    backgroundColor: '#1a2332',
    backgroundGradientFrom: '#1a2332',
    backgroundGradientTo: '#1a2332',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(77, 208, 225, ${opacity})`, // Cyan line
    labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity * 0.7})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: '#4DD0E1',
      fill: '#1a2332'
    },
    propsForBackgroundLines: {
      strokeDasharray: '', // solid line
      stroke: 'rgba(77, 208, 225, 0.3)', // Cyan grid
      strokeWidth: 1
    }
  };

  const getCo2Status = (value: number) => {
    if (value < 100000) return { color: Colors.green, text: 'Normal' };
    if (value < 150000) return { color: Colors.orange, text: 'Warning' };
    return { color: Colors.red, text: 'Critical' };
  };

  const getSo2Status = (value: number) => {
    if (value < 1000) return { color: Colors.green, text: 'Normal' };
    if (value < 2000) return { color: Colors.orange, text: 'Warning' };
    return { color: Colors.red, text: 'Critical' };
  };

  const co2Status = getCo2Status(currentReading.co2);
  const so2Status = getSo2Status(currentReading.so2);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Header with Device Name and Back Button */}
      <View style={styles.dashboardHeader}>
        <View style={styles.deviceHeaderText}>
          <Text style={styles.deviceNameLarge}>{selectedDevice?.name || 'Device 1'}</Text>
          <Text style={styles.locationLarge}>{selectedDevice?.location || 'Zone A'}</Text>
        </View>
        
        {/* Back Button - Shows device list when pressed */}
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => setShowDeviceList(true)}
          activeOpacity={0.7}
        >
          <ChevronLeft size={30} color={Colors.blue} />
        </TouchableOpacity>
      </View>

     

      {/* Stats Cards */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { borderLeftColor: co2Status.color, borderLeftWidth: 4 }]}>
          <View style={styles.statHeader}>
            <Gauge size={24} color="#FFD74D" />
            <Text style={styles.statLabel}>CO₂ Level</Text>
          </View>
          <Text style={styles.statValue}>{currentReading.co2.toFixed(0)} <Text style={styles.unit}>ppm</Text></Text>
          <Text style={[styles.statStatus, { color: co2Status.color }]}>{co2Status.text}</Text>
        </View>

        <View style={[styles.statCard, { borderLeftColor: so2Status.color, borderLeftWidth: 4 }]}>
          <View style={styles.statHeader}>
            <Gauge size={24} color="#4DD0E1" />
            <Text style={styles.statLabel}>SO₂ Level</Text>
          </View>
          <Text style={styles.statValue}>{currentReading.so2.toFixed(0)} <Text style={styles.unit}>mg/Nm³</Text></Text>
          <Text style={[styles.statStatus, { color: so2Status.color }]}>{so2Status.text}</Text>
        </View>
      </View>

      {/* Filter Status */}
      <View style={styles.statCardFull}>
        <View style={styles.statHeader}>
          <Filter size={24} color="#FFFFFF" />
          <Text style={styles.statLabel}>Filter Status</Text>
        </View>
        <View style={styles.filterBar}>
          <View style={[styles.filterProgress, { 
            width: `${currentReading.filterStatus}%`, 
            backgroundColor: currentReading.filterStatus > 50 ? Colors.green : 
                            currentReading.filterStatus > 30 ? Colors.orange : 
                            Colors.red 
          }]} />
        </View>
        <Text style={styles.filterText}>{currentReading.filterStatus.toFixed(0)}% Remaining</Text>
      </View>

       {/* Time Range Selector */}
      <View style={styles.timeRangeSelector}>
        <View style={styles.timeRangeButtons}>
          <TouchableOpacity
            style={[styles.timeRangeButton, timeRange === 1 && styles.timeRangeButtonActive]}
            onPress={() => setTimeRange(1)}
            activeOpacity={0.7}
          >
            <Text style={[styles.timeRangeButtonText, timeRange === 1 && styles.timeRangeButtonTextActive]}>1h</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.timeRangeButton, timeRange === 6 && styles.timeRangeButtonActive]}
            onPress={() => setTimeRange(6)}
            activeOpacity={0.7}
          >
            <Text style={[styles.timeRangeButtonText, timeRange === 6 && styles.timeRangeButtonTextActive]}>6h</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.timeRangeButton, timeRange === 24 && styles.timeRangeButtonActive]}
            onPress={() => setTimeRange(24)}
            activeOpacity={0.7}
          >
            <Text style={[styles.timeRangeButtonText, timeRange === 24 && styles.timeRangeButtonTextActive]}>24h</Text>
          </TouchableOpacity>
        </View>
        {lastChartUpdate && (
          <Text style={styles.lastUpdateText}>
            Last chart update: {Math.floor((Date.now() - lastChartUpdate.getTime()) / 60000)} min ago
          </Text>
        )}
      </View>

      {/* CO₂ Chart with Red Limit Line at 150,000 ppm */}
      {co2Data.length > 0 && (
        <View style={styles.darkChartCard}>
          <Text style={styles.darkChartTitle}>CO₂ Emissions - Last 24 Hours (Limit: 150,000 ppm)</Text>
          <LineChart
            data={{ 
              labels: timeLabels,
              datasets: [
                { 
                  data: co2Data,
                  color: (opacity = 1) => `rgba(255, 215, 77, ${opacity})`,
                  strokeWidth: 2
                },
                {
                  data: co2LimitLine,
                  color: (opacity = 1) => `rgba(255, 77, 77, ${opacity})`,
                  strokeWidth: 2,
                  withDots: false
                }
              ],
              legend: ['CO₂ Level', 'Limit (150k ppm)']
            }}
            width={width - 64}
            height={220}
            chartConfig={co2ChartConfig}
            bezier
            style={styles.darkChart}
            withDots={true}
            withInnerLines={true}
            withOuterLines={true}
            withVerticalLines={true}
            withHorizontalLines={true}
            withVerticalLabels={true}
            withHorizontalLabels={true}
            yAxisLabel=""
            yAxisSuffix=""
            yAxisInterval={1}
            segments={4}
            fromZero={false}
          />
        </View>
      )}

      {/* SO₂ Chart with Red Limit Line at 2,000 mg/Nm³ */}
      {so2Data.length > 0 && (
        <View style={styles.darkChartCard}>
          <Text style={styles.darkChartTitle}>SO₂ Emissions - Last 24 Hours (Limit: 2,000 mg/Nm³)</Text>
          <LineChart
            data={{ 
              labels: timeLabels,
              datasets: [
                { 
                  data: so2Data,
                  color: (opacity = 1) => `rgba(77, 208, 225, ${opacity})`,
                  strokeWidth: 2
                },
                {
                  data: so2LimitLine,
                  color: (opacity = 1) => `rgba(255, 77, 77, ${opacity})`,
                  strokeWidth: 2,
                  withDots: false
                }
              ],
              legend: ['SO₂ Level', 'Limit (2000 mg/Nm³)']
            }}
            width={width - 64}
            height={220}
            chartConfig={so2ChartConfig}
            bezier
            style={styles.darkChart}
            withDots={true}
            withInnerLines={true}
            withOuterLines={true}
            withVerticalLines={true}
            withHorizontalLines={true}
            withVerticalLabels={true}
            withHorizontalLabels={true}
            yAxisLabel=""
            yAxisSuffix=""
            yAxisInterval={1}
            segments={4}
            fromZero={false}
          />
        </View>
      )}

      {/* Predictions */}
      {prediction && (
        <View style={styles.predictionCard}>
          <View style={styles.predictionHeader}>
            <TrendingUp size={24} color="#FFFFFF" />
            <Text style={styles.predictionTitle}>AI Predictions</Text>
          </View>
          <View style={styles.predictionRow}>
            <Text style={styles.predictionLabel}>Next CO₂ Peak:</Text>
            <Text style={styles.predictionValue}>{prediction.nextCo2Peak.value.toFixed(0)} ppm</Text>
          </View>
          <View style={styles.predictionRow}>
            <Text style={styles.predictionLabel}>Next SO₂ Peak:</Text>
            <Text style={styles.predictionValue}>{prediction.nextSo2Peak.value.toFixed(0)} mg/Nm³</Text>
          </View>
          <View style={styles.predictionRow}>
            <Text style={styles.predictionLabel}>Filter Days Remaining:</Text>
            <Text style={styles.predictionValue}>{prediction.filterDegradation.daysRemaining} days</Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7E4AA',
  },
  timeRangeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: 'transparent',
  },
  timeRangeText: {
    fontSize: 14,
    color: '#011C2F',
    fontFamily: 'Poppins-SemiBold',
  },
  dataPointsText: {
    fontSize: 14,
    color: '#011C2F',
    fontFamily: 'Poppins-Regular',
  },
  scrollContent: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 120,
  },
  // Empty State Styles
  emptyContainer: {
    flex: 1,
    backgroundColor: '#F7E4AA',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  welcomeHeader: {
    position: 'absolute',
    top: 60,
    left: 24,
    zIndex: 10,
  },
  emptyWelcome: {
    fontSize: 28,
    color: Colors.blue,
    fontFamily: 'Poppins-ExtraBold',
    textAlign: 'left',
  },
  backButton: {
    position: 'absolute',
    top: 25,
    right: 24,
    zIndex: 10,
    width: 50,
    height: 50,
    borderRadius: 50,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Colors.light.inputBorder,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emptyContent: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingBottom: 100,
  },
  emptyTitle: {
    fontSize: 24,
    fontFamily: 'Poppins-SemiBold',
    color: Colors.blue,
    marginTop: 24,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    color: Colors.gray,
    fontFamily: 'Poppins-Regular',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  // Device List Styles
  deviceListContainer: {
    flex: 1,
    backgroundColor: '#F7E4AA',
    paddingTop: 60,
    paddingHorizontal: 24,
  },
  deviceListHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  deviceListTitle: {
    fontSize: 28,
    color: Colors.blue,
    fontFamily: 'Poppins-ExtraBold',
  },
  deviceListSubtitle: {
    fontSize: 16,
    color: Colors.gray,
    fontFamily: 'Poppins-Regular',
    marginBottom: 24,
  },
  deviceListContent: {
    paddingBottom: 120,
  },
  deviceCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.light.inputBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  deviceCardSelected: {
    borderColor: Colors.blue,
    borderWidth: 2,
  },
  deviceCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  deviceIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(1, 28, 47, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  deviceTextContainer: {
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    color: Colors.blue,
    fontFamily: 'Poppins-SemiBold',
    marginBottom: 4,
  },
  deviceLocation: {
    fontSize: 14,
    color: Colors.gray,
    fontFamily: 'Poppins-Regular',
    marginBottom: 4,
  },
  deviceStatus: {
    fontSize: 12,
    color: Colors.gray,
    fontFamily: 'Poppins-Regular',
  },
  statusText: {
    fontFamily: 'Poppins-SemiBold',
  },
  statusActive: {
    color: Colors.green,
  },
  statusWarning: {
    color: Colors.orange,
  },
  statusInactive: {
    color: Colors.red,
  },
  noDevicesContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  noDevicesText: {
    fontSize: 16,
    color: Colors.gray,
    fontFamily: 'Poppins-Regular',
    marginTop: 12,
  },
  scanNewButton: {
    backgroundColor: Colors.blue,
    paddingVertical: 16,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  scanNewButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
  },
  // Dashboard Styles
  dashboardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  deviceHeaderText: {
    flex: 1,
  },
  deviceNameLarge: {
    fontSize: 32,
    color: '#011C2F',
    fontFamily: 'Poppins-ExtraBold',
    marginBottom: 0,
  },
  locationLarge: {
    fontSize: 18,
    color: '#011C2F',
    fontFamily: 'Poppins-Regular',
  },
  timeRangeSelector: {
    marginBottom: 16,
    alignItems: 'center',
  },
  timeRangeButtons: {
    flexDirection: 'row',
    backgroundColor: '#2a3b4d',
    borderRadius: 12,
    padding: 4,
    marginBottom: 8,
  },
  timeRangeButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginHorizontal: 2,
  },
  timeRangeButtonActive: {
    backgroundColor: Colors.blue,
  },
  timeRangeButtonText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.6)',
    fontFamily: 'Poppins-SemiBold',
  },
  timeRangeButtonTextActive: {
    color: '#FFFFFF',
  },
  lastUpdateText: {
    fontSize: 12,
    color: '#011C2F',
    fontFamily: 'Poppins-Regular',
    opacity: 0.7,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#2a3b4d',
    padding: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statCardFull: {
    backgroundColor: '#2a3b4d',
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    fontFamily: 'Poppins-SemiBold',
  },
  statValue: {
    fontSize: 28,
    fontFamily: 'Poppins-ExtraBold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  unit: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: 'rgba(255, 255, 255, 0.6)',
  },
  statStatus: {
    fontSize: 12,
    fontFamily: 'Poppins-SemiBold',
  },
  filterBar: {
    height: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  filterProgress: {
    height: '100%',
    borderRadius: 6,
  },
  filterText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontFamily: 'Poppins-SemiBold',
  },
  // Dark Chart Styles
  darkChartCard: {
    backgroundColor: '#1a2332',
    padding: 20,
    borderRadius: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  darkChartTitle: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  darkChart: {
    borderRadius: 12,
    marginVertical: 8,
  },
  predictionCard: {
    backgroundColor: '#2a3b4d',
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  predictionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  predictionTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    color: '#FFFFFF',
  },
  predictionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  predictionLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    fontFamily: 'Poppins-Regular',
  },
  predictionValue: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#FFFFFF',
  },
});