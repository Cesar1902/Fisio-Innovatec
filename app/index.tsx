import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { View, StyleSheet, Platform, Text } from 'react-native';
import LottieView from 'lottie-react-native';
import { Bone } from 'lucide-react-native'; // ícono representativo de fisioterapia

const ANIMATION_URL = "https://lottie.host/70a516da-f244-4de0-b7ae-23891ceff3bb/YJKHW0Mpd9.json"; 

let Player: any = null;
if (Platform.OS === 'web') {
  Player = require('@lottiefiles/react-lottie-player').Player;
}

export default function Index() {
  const [isAnimationFinished, setIsAnimationFinished] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsAnimationFinished(true);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  if (isAnimationFinished) {
    return <Redirect href="/tipoUsuario" />;
  }

  return (
    <View style={styles.container}>
      {Platform.OS === 'web' ? (
        <Player
          autoplay
          loop={false}
          src={ANIMATION_URL}
          style={styles.animation}
          onEvent={(event: string) => {
            if (event === 'complete') setIsAnimationFinished(true);
          }}
        />
      ) : (
        <LottieView
          source={{ uri: ANIMATION_URL }}
          autoPlay
          loop={false}
          style={styles.animation}
          onAnimationFinish={() => setIsAnimationFinished(true)}
        />
      )}

      <Text style={styles.title}>FisioVital</Text>
      <Text style={styles.subtitle}>Movilidad para tu bienestar</Text>

      <View style={styles.footer}>
        <Bone size={16} color="#1E293B" />
        <Text style={styles.footerText}>InnovaVital Group</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#55C6F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  animation: {
    width: 300,
    height: 300,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#E0F2FE',
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 40,
    gap: 6,
  },
  footerText: {
    fontSize: 14,
    color: '#1E293B',
    fontWeight: '500',
  },
});
