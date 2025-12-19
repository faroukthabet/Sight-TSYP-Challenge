#include "BluetoothSerial.h"

BluetoothSerial SerialBT;

// MQ135 configuration
#define MQ135_PIN 34        // ADC pin
#define ADC_MAX 4095.0
#define VREF 3.3            // ESP32 ADC reference voltage

void setup() {
  Serial.begin(115200);

  // Initialize Bluetooth
  if (!SerialBT.begin("ESP32_MQ135")) {
    Serial.println("Bluetooth initialization failed");
    while (1);
  }

  Serial.println("Bluetooth started. Device name: ESP32_MQ135");

  // Configure ADC
  analogReadResolution(12);          // 12-bit resolution (0–4095)
  analogSetPinAttenuation(MQ135_PIN, ADC_11db); // Allows reading up to ~3.3V
}

void loop() {
  int rawADC = analogRead(MQ135_PIN);
  float voltage = (rawADC / ADC_MAX) * VREF;

  // Create JSON string
  String jsonData = "{";
  jsonData += "\"sensor\":\"MQ135\",";
  jsonData += "\"raw_adc\":" + String(rawADC) + ",";
  jsonData += "\"voltage\":" + String(voltage, 2);
  jsonData += "}";

  // Send over Bluetooth
  SerialBT.println(jsonData);

  // Debug on USB serial
  Serial.println(jsonData);

  delay(1000);  // Send every 1 second
}