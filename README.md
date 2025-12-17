<p align="center">
  <img src="assets/images/1.png" alt="ECOGUARD Logo" width="300" />
</p>

# ECOGUARD 

##  About ECOGUARD

ECOGUARD is an intelligent environmental monitoring platform designed to help industries **monitor, analyze, and reduce gas emissions** in real time.

It combines **IoT devices**, a **scalable backend**, **AI-powered predictions**, and a **cross-platform mobile application** to deliver actionable insights and instant alerts when emission levels exceed safe thresholds.

---

##  Problem Statement

Environmental gas monitoring is often:

* Expensive
* Technically complex
* Not available in real time

As a result, users lack visibility into emission data and receive no early warnings when pollution levels become dangerous.

---

##  Our Solution

ECOGUARD provides:

*  Smart IoT sensors for real-time gas measurement
*  AI prediction for gas emissions
*  A user-friendly mobile application
*  Instant alerts when thresholds are exceeded
*  Clear dashboards with historical data

---

##  Mobile Application (Rork / Expo)

The ECOGUARD mobile app is built as a **native cross-platform application** using **React Native and Expo Router**, exportable to web.

### Key Features

* Easy device connection via **QR code scanning**
* Real-time gas emission visualization
* AI-based emission predictions
* Customizable thresholds
* Notifications & alerts
* Persistent dashboards for registered devices

### Technologies

* React Native
* Expo & Expo Router
* TypeScript
* React Query
* Lucide React Native

### Running the Mobile App

```bash
bun install
bun run start
```

Test options:

*  Expo Go / Rork App (scan QR code)
*  Web preview: `bun run start-web`
*  iOS / Android emulator (optional)

---

##  Backend API (NestJS)

The backend is developed using **NestJS**, a progressive Node.js framework for building scalable server-side applications.

### Backend Features

* Secure authentication (token-based)
* RESTful APIs
* Device & user management
* Sensor data ingestion
* AI prediction integration

### Backend Setup

```bash
npm install
npm run start:dev
```

### Testing

```bash
npm run test
npm run test:e2e
```

---

##  IoT Devices

Each ECOGUARD device:

* Is powered by **ESP32**
* Contains gas sensors for emission measurement
* Has a unique **QR code** for pairing
* Sends real-time data to the backend

Once scanned, devices are permanently linked to the user account and appear in the app dashboard.

---

##  Project Structure

The ECOGUARD project is organized as a **full-stack system**, combining mobile, backend, and IoT components.

```text
ECOGUARD/
├── backend/                 # NestJS backend application
│   ├── src/
│   │   ├── auth/            # Authentication & authorization
│   │   ├── users/           # User management
│   │   ├── devices/         # IoT device management
│   │   ├── emissions/       # Gas emission data handling
│   │   ├── predictions/     # AI prediction logic
│   │   ├── notifications/   # Alerts & notifications
│   │   ├── app.module.ts    # Root module
│   │   └── main.ts          # Application entry point
│   ├── test/                # Unit & e2e tests
│   ├── package.json
│   └── tsconfig.json
│
├── mobile/                  # React Native / Expo mobile app
│   ├── app/                 # Expo Router screens
│   │   ├── (tabs)/          # Tab navigation
│   │   ├── modal.tsx        # Modal screens
│   │   └── +not-found.tsx   # 404 screen
│   ├── assets/              # Images & icons
│   ├── constants/           # App constants
│   ├── app.json             # Expo configuration
│   ├── package.json
│   └── tsconfig.json
│
├── iot/                     # ESP32 firmware & sensor code
│   ├── src/
│   │   ├── sensors/         # Gas sensor drivers
│   │   ├── wifi/            # Network connectivity
│   │   └── main.ino         # ESP32 entry point
│   └── README.md
│
└── README.md                # Project documentation
```

This structure ensures **clear separation of concerns**, scalability, and easy collaboration across teams.

---

##  AI & Emission Prediction

ECOGUARD integrates AI models to:

* Analyze historical emission data
* Predict future gas emission values
* Detect abnormal behavior
* Enable preventive actions before critical thresholds are reached

---

## 🛠 Tech Stack

* **Mobile**: React Native, Expo, TypeScript
* **Backend**: NestJS, Node.js
* **Database**: PostgreSQL / MongoDB (configurable)
* **IoT**: ESP32, gas sensors
* **AI**: Machine learning prediction models
* **Notifications**: Expo / Firebase

---

##  Deployment

### Mobile App

* EAS Build & Submit for iOS and Android

```bash
eas build --platform ios
eas build --platform android
```

### Backend

* Can be deployed on any Node.js-compatible cloud platform
* Docker & cloud services supported

---

##  Resources

* NestJS Docs: [https://docs.nestjs.com](https://docs.nestjs.com)
* Expo Docs: [https://docs.expo.dev](https://docs.expo.dev)
* React Native Docs: [https://reactnative.dev](https://reactnative.dev)

---

##  License

This project is licensed under the MIT License.

