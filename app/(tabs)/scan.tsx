import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, TextInput, Platform } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter, useFocusEffect } from 'expo-router';
import { QrCode, Camera, X } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useDevices } from '@/contexts/DeviceContext';

export default function ScanScreen() {
  const router = useRouter();
  // UPDATED: Added setSelectedDevice
  const { addDevice, setSelectedDevice } = useDevices();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [deviceData, setDeviceData] = useState({
    deviceId: '',
    name: '',
    location: '',
    description: '',
  });
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Reset function to clear all scan state
  const resetScanState = useCallback(() => {
    console.log('Resetting scan state...');
    setScanned(false);
    setShowForm(false);
    setDeviceData({
      deviceId: '',
      name: '',
      location: '',
      description: '',
    });
    setShowSuccessModal(false);
  }, []);

  // Reset when component mounts
  useEffect(() => {
    resetScanState();
  }, [resetScanState]);

  // Reset when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      console.log('Scan screen focused, resetting state');
      resetScanState();
      
      return () => {
        console.log('Scan screen unfocused');
      };
    }, [resetScanState])
  );

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Camera size={80} color={Colors.gray} strokeWidth={1.5} />
        <Text style={styles.permissionTitle}>Camera Permission Required</Text>
        <Text style={styles.permissionMessage}>
          EcoGuard needs camera access to scan QR codes on devices
        </Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.permissionButtonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;
    
    console.log('New QR code scanned:', data);
    setScanned(true);
    
    try {
      const qrData = JSON.parse(data);
      setDeviceData({
        deviceId: qrData.deviceId || data,
        name: '',
        location: '',
        description: '',
      });
      setShowForm(true);
    } catch {
      setDeviceData({
        deviceId: data,
        name: '',
        location: '',
        description: '',
      });
      setShowForm(true);
    }
  };

  const handleAddDevice = async () => {
    if (!deviceData.name || !deviceData.location) {
      Alert.alert('Error', 'Please fill in device name and location');
      return;
    }

    try {
      await addDevice({
        deviceId: deviceData.deviceId,
        userId: 'currentUserId',
        name: deviceData.name,
        location: deviceData.location,
        description: deviceData.description,
        signalStrength: 85,
        status: 'paired',
      });

      setShowSuccessModal(true);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to add device');
    }
  };

  const handleCancel = () => {
    resetScanState();
  };

  // UPDATED: Clear selected device before navigating
  const handleGoToHome = () => {
    resetScanState();
    // Clear selected device to ensure dashboard shows device list
    setSelectedDevice(null);
    router.replace('/(tabs)/dashboard' as any);
  };

  // IMPORTANT: Always check if we should show camera or form
  if (showForm) {
    return (
      <View style={styles.formContainer}>
        {/* Header with Device Info on left and X button on right */}
        <View style={styles.formHeader}>
          <Text style={styles.formTitle}>Device Information</Text>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={handleCancel}
            activeOpacity={0.7}
          >
            <X size={24} color={Colors.blue} />
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Device ID</Text>
            <TextInput
              style={[styles.input, styles.inputDisabled]}
              value={deviceData.deviceId}
              editable={false}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Device Name *</Text>
            <TextInput
              style={styles.input}
              value={deviceData.name}
              onChangeText={(text) => setDeviceData(prev => ({ ...prev, name: text }))}
              placeholder="e.g., Factory A - Monitor 1"
              placeholderTextColor={Colors.light.placeholder}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Location *</Text>
            <TextInput
              style={styles.input}
              value={deviceData.location}
              onChangeText={(text) => setDeviceData(prev => ({ ...prev, location: text }))}
              placeholder="e.g., Building 2, Section A"
              placeholderTextColor={Colors.light.placeholder}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Description (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={deviceData.description}
              onChangeText={(text) => setDeviceData(prev => ({ ...prev, description: text }))}
              placeholder="Additional notes..."
              placeholderTextColor={Colors.light.placeholder}
              multiline
              numberOfLines={3}
            />
          </View>

          <TouchableOpacity style={styles.submitButton} onPress={handleAddDevice}>
            <Text style={styles.submitButtonText}>Pair & Register Device</Text>
          </TouchableOpacity>
        </View>

        {/* SUCCESS MODAL */}
        {showSuccessModal && (
          <View style={styles.modalOverlay}>
            <View style={styles.successModal}>
              <View style={styles.successIconContainer}>
                <Text style={styles.successIcon}>✓</Text>
              </View>
              <Text style={styles.successTitle}>Success!</Text>
              <Text style={styles.successMessage}>EcoGuard Device Successfully Added</Text>
              <TouchableOpacity
                style={styles.successButton}
                onPress={handleGoToHome}
              >
                <Text style={styles.successButtonText}>Go to Home</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    );
  }

  // Show camera view (this is the default state)
  return (
    <View style={styles.container}>
      {Platform.OS !== 'web' ? (
        <CameraView
          key={scanned ? 'camera-scanned' : 'camera-active'} // Add key to force re-render
          style={styles.camera}
          facing="back"
          onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ['qr'],
          }}
        />
      ) : (
        <View style={styles.webPlaceholder}>
          <QrCode size={80} color={Colors.white} strokeWidth={1.5} />
          <Text style={styles.webText}>QR Scanner requires native camera</Text>
          <TouchableOpacity
            style={styles.simulateButton}
            onPress={() => {
              // Generate a NEW random ID each time
              const newDeviceId = `EG-${Math.random().toString(36).substring(2, 10).toUpperCase()}-${Date.now().toString().slice(-4)}`;
              setDeviceData({
                deviceId: newDeviceId,
                name: '',
                location: '',
                description: '',
              });
              setShowForm(true);
            }}
          >
            <Text style={styles.simulateButtonText}>Simulate QR Scan (Web)</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.overlay}>
        <View style={styles.scanArea}>
          <View style={[styles.corner, styles.cornerTopLeft]} />
          <View style={[styles.corner, styles.cornerTopRight]} />
          <View style={[styles.corner, styles.cornerBottomLeft]} />
          <View style={[styles.corner, styles.cornerBottomRight]} />
        </View>
        <Text style={styles.instruction}>Position QR code within frame</Text>
      </View>

      {scanned && !showForm && (
        <TouchableOpacity
          style={styles.rescanButton}
          onPress={() => setScanned(false)}
        >
          <Text style={styles.rescanButtonText}>Tap to Scan Again</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ... (styles remain the same) ...

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.blue,
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: Colors.light.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  permissionTitle: {
    fontSize: 24,
    color: Colors.blue,
    marginTop: 24,
    marginBottom: 8,
    fontFamily: 'Poppins-SemiBold',
    textAlign: 'center',
  },
  permissionMessage: {
    fontSize: 16,
    color: Colors.gray,
    textAlign: 'center',
    marginBottom: 32,
    fontFamily: 'Poppins-Regular',
    lineHeight: 22,
  },
  permissionButton: {
    backgroundColor: Colors.blue,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 20,
    minWidth: 200,
    alignItems: 'center',
  },
  permissionButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
  },
  message: {
    fontSize: 16,
    color: Colors.white,
    textAlign: 'center',
    padding: 20,
    fontFamily: 'Poppins-Regular',
  },
  camera: {
    flex: 1,
  },
  webPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.blue,
  },
  webText: {
    fontSize: 16,
    color: Colors.white,
    marginTop: 16,
    marginBottom: 24,
    fontFamily: 'Poppins-Regular',
  },
  simulateButton: {
    backgroundColor: Colors.white,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 20,
  },
  simulateButtonText: {
    color: Colors.blue,
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanArea: {
    width: 250,
    height: 250,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: Colors.white,
  },
  cornerTopLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 10,
  },
  cornerTopRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 10,
  },
  cornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 10,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 10,
  },
  instruction: {
    marginTop: 40,
    fontSize: 16,
    color: Colors.white,
    backgroundColor: 'rgba(1, 28, 47, 0.7)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    fontFamily: 'Poppins-Regular',
  },
  rescanButton: {
    position: 'absolute',
    bottom: 40,
    left: 24,
    right: 24,
    backgroundColor: Colors.white,
    paddingVertical: 16,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  rescanButtonText: {
    color: Colors.blue,
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
  },
  // Form Styles
  formContainer: {
    flex: 1,
    backgroundColor: '#F7E4AA',
    paddingTop: 60,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 32,
    marginTop: 20,
  },
  formTitle: {
    fontSize: 28,
    color: Colors.blue,
    fontFamily: 'Poppins-ExtraBold',
    textAlign: 'left',
    flex: 1,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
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
  form: {
    paddingHorizontal: 24,
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    color: Colors.blue,
    marginBottom: 8,
    fontFamily: 'Poppins-SemiBold',
  },
  input: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.light.inputBorder,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: Colors.blue,
    fontFamily: 'Poppins-Regular',
  },
  inputDisabled: {
    backgroundColor: Colors.lightGray,
    color: Colors.gray,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: Colors.blue,
    paddingVertical: 16,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  submitButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
  },
  // Modal Styles
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  successModal: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 32,
    width: '80%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 10,
  },
  successIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  successIcon: {
    fontSize: 40,
    color: Colors.white,
    fontWeight: 'bold',
  },
  successTitle: {
    fontSize: 24,
    fontFamily: 'Poppins-ExtraBold',
    color: Colors.blue,
    marginBottom: 8,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: Colors.gray,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  successButton: {
    backgroundColor: Colors.blue,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 20,
    minWidth: 200,
    alignItems: 'center',
  },
  successButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
  },
});