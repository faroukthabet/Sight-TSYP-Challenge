import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import React, { useEffect } from 'react';
import { AlertCircle, AlertTriangle, Bell } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useDevices } from '@/contexts/DeviceContext';

export default function AlertsScreen() {
  const { devices, sensorReadings } = useDevices();

  // Generate alerts from device data since there's no alerts property
  const generateAlerts = () => {
    const generatedAlerts: any[] = [];
    
    if (!devices || devices.length === 0) return generatedAlerts;
    
    devices.forEach(device => {
      const readings = sensorReadings[device.id] || [];
      const latestReading = readings[readings.length - 1];
      
      if (!latestReading) return;
      
      // Check for CO2 alerts (threshold: 150,000 ppm)
      if (latestReading.co2 >= 150000) {
        const alert = {
          id: `${device.id}-co2-${Date.now()}`,
          type: 'CO2_CRITICAL',
          severity: 'high',
          message: `CRITICAL: CO₂ limit exceeded at ${device.name}: ${latestReading.co2.toFixed(0)} ppm`,
          value: latestReading.co2,
          threshold: 150000,
          timestamp: new Date().toISOString(),
          read: false,
          deviceId: device.id,
        };
        generatedAlerts.push(alert);
      } else if (latestReading.co2 >= 100000) {
        const alert = {
          id: `${device.id}-co2-${Date.now()}`,
          type: 'CO2_WARNING',
          severity: 'medium',
          message: `Warning: High CO₂ level at ${device.name}: ${latestReading.co2.toFixed(0)} ppm`,
          value: latestReading.co2,
          threshold: 100000,
          timestamp: new Date().toISOString(),
          read: false,
          deviceId: device.id,
        };
        generatedAlerts.push(alert);
      }
      
      // Check for SO2 alerts (threshold: 2,000 mg/Nm³)
      if (latestReading.so2 >= 2000) {
        const alert = {
          id: `${device.id}-so2-${Date.now()}`,
          type: 'SO2_CRITICAL',
          severity: 'high',
          message: `CRITICAL: SO₂ limit exceeded at ${device.name}: ${latestReading.so2.toFixed(0)} mg/Nm³`,
          value: latestReading.so2,
          threshold: 2000,
          timestamp: new Date().toISOString(),
          read: false,
          deviceId: device.id,
        };
        generatedAlerts.push(alert);
      } else if (latestReading.so2 >= 1000) {
        const alert = {
          id: `${device.id}-so2-${Date.now()}`,
          type: 'SO2_WARNING',
          severity: 'medium',
          message: `Warning: Elevated SO₂ level at ${device.name}: ${latestReading.so2.toFixed(0)} mg/Nm³`,
          value: latestReading.so2,
          threshold: 1000,
          timestamp: new Date().toISOString(),
          read: false,
          deviceId: device.id,
        };
        generatedAlerts.push(alert);
      }
      
      // Check for filter alerts
      if (latestReading.filterStatus < 30) {
        const alert = {
          id: `${device.id}-filter-${Date.now()}`,
          type: 'FILTER_WARNING',
          severity: 'low',
          message: `Filter needs replacement at ${device.name}: ${latestReading.filterStatus.toFixed(0)}% remaining`,
          value: latestReading.filterStatus,
          threshold: 30,
          timestamp: new Date().toISOString(),
          read: false,
          deviceId: device.id,
        };
        generatedAlerts.push(alert);
      }
    });
    
    return generatedAlerts;
  };
  
  const alerts = generateAlerts();

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
      case 'high':
        return Colors.red;
      case 'medium':
        return Colors.orange;
      case 'low':
        return '#FFD700';
      default:
        return Colors.gray;
    }
  };

  const getSeverityIcon = (severity: string) => {
    if (severity === 'critical' || severity === 'high') {
      return AlertCircle;
    }
    return AlertTriangle;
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

  if (alerts.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.welcomeHeader}><Text style={styles.emptyWelcome}>Aletrs </Text></View>
        <Bell size={80} color={Colors.gray} strokeWidth={1.5} />
        <Text style={styles.emptyTitle}>No Alerts For The Moment</Text>
        <Text style={styles.emptySubtitle}>You will be notified when there are any issues</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>
            {alerts.filter(a => !a.read).length} Unread Alerts
          </Text>
          {alerts.length > 0 && (
            <TouchableOpacity onPress={() => {}}>
              <Text style={styles.clearButton}>Clear All</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {alerts.map((alert) => {
          const SeverityIcon = getSeverityIcon(alert.severity);
          const severityColor = getSeverityColor(alert.severity);

          return (
            <TouchableOpacity
              key={alert.id}
              style={[
                styles.alertCard,
                !alert.read && styles.alertCardUnread,
              ]}
              onPress={() => {
                // Mark as read functionality
                console.log('Marking alert as read:', alert.id);
              }}
              activeOpacity={0.7}
            >
              <View style={styles.alertHeader}>
                <View style={[styles.iconContainer, { backgroundColor: severityColor + '20' }]}>
                  <SeverityIcon size={24} color={severityColor} />
                </View>
                <View style={styles.alertInfo}>
                  <View style={styles.alertTitleRow}>
                    <Text style={styles.alertType}>
                      {alert.type.replace(/_/g, ' ').toUpperCase()}
                    </Text>
                    {!alert.read && <View style={styles.unreadDot} />}
                  </View>
                  <Text style={styles.alertMessage}>{alert.message}</Text>
                  <Text style={styles.alertTime}>
                    {new Date(alert.timestamp).toLocaleString()}
                  </Text>
                </View>
              </View>

              {alert.value && alert.threshold && (
                <View style={styles.alertDetails}>
                  <Text style={styles.detailText}>
                    Value: <Text style={styles.detailValue}>{alert.value.toFixed(2)}</Text>
                  </Text>
                  <Text style={styles.detailText}>
                    Threshold: <Text style={styles.detailValue}>{alert.threshold.toFixed(2)}</Text>
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:Colors.light.background,
  },
  header: {
    paddingTop: 40, // Increased from implicit/default
    paddingBottom: 20, // Added for more bottom spacing
    backgroundColor: Colors.light.background,
    
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 8, // Added extra padding on top of content
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: 'Poppins-SemiBold',
    color: Colors.blue,
    marginTop: 8, // Added margin to push text down
  },
  clearButton: {
    color: Colors.red,
    fontSize: 20,
    fontFamily: 'Poppins-SemiBold',
    marginTop: 8, // Added margin to align with headerTitle
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 24,
    paddingBottom: 120,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: '#F7E4AA',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingTop: 60,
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
    lineHeight: 22,
  },
  alertCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  alertCardUnread: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.blue,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  alertInfo: {
    flex: 1,
  },
  alertTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  alertType: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    color: Colors.blue,
    marginRight: 8,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.blue,
  },
  alertMessage: {
    fontSize: 16,
    color: Colors.blue,
    fontFamily: 'Poppins-Regular',
    marginBottom: 4,
    lineHeight: 22,
  },
  alertTime: {
    fontSize: 12,
    color: Colors.gray,
    fontFamily: 'Poppins-Regular',
  },
  alertDetails: {
    flexDirection: 'row',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.light.inputBorder,
    gap: 16,
  },
  detailText: {
    fontSize: 14,
    color: Colors.gray,
    fontFamily: 'Poppins-Regular',
  },
  detailValue: {
    fontFamily: 'Poppins-SemiBold',
    color: Colors.blue,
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
});