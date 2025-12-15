import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect, useMemo } from 'react';
import { LineChart } from 'react-native-chart-kit';
import { Gauge, TrendingUp, Filter, Factory, ChevronLeft, ChevronRight } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useDevices } from '@/contexts/DeviceContext';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const router = useRouter();
  const { devices, selectedDevice, sensorReadings, predictions, setSelectedDevice } = useDevices();
  const [currentReading, setCurrentReading] = useState({ co2: 0, so2: 0, filterStatus: 0 });
  const [showDeviceList, setShowDeviceList] = useState(false);

  const readings = useMemo(() => {
    return selectedDevice ? sensorReadings[selectedDevice.id] || [] : [];
  }, [selectedDevice, sensorReadings]);
  const prediction = selectedDevice ? predictions[selectedDevice.id] : null;

  useEffect(() => {
    if (readings.length > 0) {
      const latest = readings[readings.length - 1];
      setCurrentReading({
        co2: latest.co2,
        so2: latest.so2,
        filterStatus: latest.filterStatus,
      });
    }
  }, [readings]);

  // If no devices at all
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

  // CHANGED: Always show device list first when user has devices
  // This ensures "Go to Home" always shows device selection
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

  // Main Dashboard with selected device (only shows after user selects a device)
  const co2Data = readings.slice(-10).map(r => r.co2);
  const so2Data = readings.slice(-10).map(r => r.so2);

  // Generate time labels based on current time
  const generateTimeLabels = () => {
    const now = new Date();
    const currentHour = now.getHours();
    
    // Calculate hours to show (every 6 hours before current time)
    const hour1 = ((currentHour - 18) + 24) % 24;
    const hour2 = ((currentHour - 12) + 24) % 24;
    const hour3 = ((currentHour - 6) + 24) % 24;
    
    const formatHour = (h: number) => `${h.toString().padStart(2, '0')}:00`;
    
    // Create labels array with empty strings for intermediate points
    const labels = [];
    for (let i = 0; i < 10; i++) {
      if (i === 0) labels.push(formatHour(hour1));
      else if (i === 3) labels.push(formatHour(hour2));
      else if (i === 6) labels.push(formatHour(hour3));
      else if (i === 9) labels.push('Now');
      else labels.push('');
    }
    
    return labels;
  };

  const timeLabels = generateTimeLabels();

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

      {/* CO₂ Chart with Red Limit Line at 150,000 ppm */}
      {co2Data.length > 0 && (
        <View style={styles.darkChartCard}>
          <Text style={styles.darkChartTitle}>Today's CO₂ Emissions (Limit: 150,000 ppm)</Text>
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
                  data: [150000, 150000, 150000, 150000, 150000, 150000, 150000, 150000, 150000, 150000],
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
          <Text style={styles.darkChartTitle}>Today's SO₂ Emissions (Limit: 2,000 mg/Nm³)</Text>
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
                  data: [2000, 2000, 2000, 2000, 2000, 2000, 2000, 2000, 2000, 2000],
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
  scrollContent: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 120,
  },
  // Empty State Styles
  emptyContainer: {
    flex: 1,
    backgroundColor: Colors.light.background,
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
    top: 30,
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
    backgroundColor: Colors.light.background,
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
    marginBottom: 4,
  },
  locationLarge: {
    fontSize: 18,
    color: '#011C2F',
    fontFamily: 'Poppins-Regular',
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