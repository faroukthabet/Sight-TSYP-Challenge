import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import Colors from '@/constants/colors';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Image
          source={require('./../assets/images/bluelogo_nobg.png')}
          style={[styles.logo, {
            width: 300,     
            height: 300,
            resizeMode: 'contain'
  }]}
        />
        <Text style={[styles.subtitle, { marginTop: 200 }]}>
  Real-time Industrial CO₂ and SO₂ Emission Monitoring
</Text>
      </View>

      <View style={styles.buttonsContainer}>
        <TouchableOpacity
          style={[styles.button, styles.buttonDark]}
          onPress={() => router.push('/auth/login')}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonTextLight}>Log In</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.buttonLight]}
          onPress={() => router.push('/auth/signup')}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonTextDark}>Sign Up</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5DFA1',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 60,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 40,
  },
  logo: {
    width: 220,
    height: 140,
  },
  subtitle: {
    marginTop: 20,
    fontSize: 12,
    color: Colors.blue,
    textAlign: 'center',
    width: 260,
  },
  buttonsContainer: {
    width: '100%',
    alignItems: 'center',
    gap: 16,
    marginBottom: 20,
  },
  button: {
    width: '70%',
    paddingVertical: 14,
    borderRadius: 35,
    alignItems: 'center',
  },
  buttonDark: {
    backgroundColor: Colors.blue,
  },
  buttonLight: {
    backgroundColor: Colors.gold,
  },
  buttonTextLight: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonTextDark: {
    color: Colors.blue,
    fontSize: 16,
    fontWeight: '600',
  },
});
