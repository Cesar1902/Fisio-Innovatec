import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, Clock, Dumbbell, Target, ChartBar as BarChart2 } from 'lucide-react-native';

export default function ExerciseDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  // Mock data - In a real app, fetch this based on the exercise ID
  const exercise = {
    id,
    name: 'Estiramiento de Hombros',
    description: 'Un ejercicio diseñado para mejorar la movilidad y flexibilidad de los hombros, ayudando a reducir la tensión y prevenir lesiones.',
    duration: '15 min',
    difficulty: 'Principiante',
    targetArea: 'Hombros',
    sets: 3,
    reps: '12-15',
    restTime: '30 segundos',
    images: [
      'https://images.unsplash.com/photo-1576678927484-cc907957088c?q=80&w=300&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?q=80&w=300&auto=format&fit=crop',
    ],
    steps: [
      {
        title: 'Posición inicial',
        description: 'Párate con los pies separados al ancho de los hombros, brazos relajados a los costados.',
        image: 'https://images.unsplash.com/photo-1576678927484-cc907957088c?q=80&w=300&auto=format&fit=crop'
      },
      {
        title: 'Movimiento',
        description: 'Levanta lentamente ambos brazos hacia los lados hasta que estén paralelos al suelo.',
        image: 'https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?q=80&w=300&auto=format&fit=crop'
      },
      {
        title: 'Estiramiento',
        description: 'Mantén la posición durante 15-30 segundos, sintiendo el estiramiento en los hombros.',
        image: 'https://images.unsplash.com/photo-1597452485669-2c7bb5fef90d?q=80&w=300&auto=format&fit=crop'
      },
    ],
    tips: [
      'Mantén la espalda recta durante todo el ejercicio',
      'Respira de manera constante y controlada',
      'No fuerces el movimiento si sientes dolor',
      'Realiza el movimiento de manera lenta y controlada'
    ],
    precautions: [
      'Evita este ejercicio si tienes lesiones recientes en los hombros',
      'Detente si sientes dolor agudo',
      'Consulta con tu fisioterapeuta si tienes dudas'
    ]
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={24} color="#0EA5E9" />
        </TouchableOpacity>
        <Text style={styles.title}>{exercise.name}</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.imageGallery}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {exercise.images.map((image, index) => (
              <Image
                key={index}
                source={{ uri: image }}
                style={styles.galleryImage}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Clock size={20} color="#0EA5E9" />
              <Text style={styles.infoLabel}>Duración</Text>
              <Text style={styles.infoValue}>{exercise.duration}</Text>
            </View>
            <View style={styles.infoItem}>
              <Dumbbell size={20} color="#0EA5E9" />
              <Text style={styles.infoLabel}>Dificultad</Text>
              <Text style={styles.infoValue}>{exercise.difficulty}</Text>
            </View>
            <View style={styles.infoItem}>
              <Target size={20} color="#0EA5E9" />
              <Text style={styles.infoLabel}>Zona</Text>
              <Text style={styles.infoValue}>{exercise.targetArea}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Descripción</Text>
          <Text style={styles.description}>{exercise.description}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Series y Repeticiones</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{exercise.sets}</Text>
              <Text style={styles.statLabel}>Series</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{exercise.reps}</Text>
              <Text style={styles.statLabel}>Repeticiones</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{exercise.restTime}</Text>
              <Text style={styles.statLabel}>Descanso</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Instrucciones</Text>
          {exercise.steps.map((step, index) => (
            <View key={index} style={styles.step}>
              <Text style={styles.stepTitle}>{`${index + 1}. ${step.title}`}</Text>
              <Image source={{ uri: step.image }} style={styles.stepImage} />
              <Text style={styles.stepDescription}>{step.description}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Consejos</Text>
          {exercise.tips.map((tip, index) => (
            <View key={index} style={styles.tipItem}>
              <View style={styles.tipBullet} />
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>

        <View style={[styles.section, { marginBottom: 40 }]}>
          <Text style={styles.sectionTitle}>Precauciones</Text>
          {exercise.precautions.map((precaution, index) => (
            <View key={index} style={styles.precautionItem}>
              <Text style={styles.precautionText}>• {precaution}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
    flex: 1,
  },
  content: {
    flex: 1,
  },
  imageGallery: {
    backgroundColor: '#FFFFFF',
    padding: 20,
  },
  galleryImage: {
    width: 280,
    height: 200,
    borderRadius: 16,
    marginRight: 16,
  },
  infoSection: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoItem: {
    alignItems: 'center',
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginTop: 2,
  },
  section: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#64748B',
    lineHeight: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    borderRadius: 16,
    padding: 20,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0EA5E9',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#64748B',
  },
  statDivider: {
    width: 1,
    height: '100%',
    backgroundColor: '#E2E8F0',
    marginHorizontal: 16,
  },
  step: {
    marginBottom: 24,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 12,
  },
  stepImage: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    marginBottom: 12,
  },
  stepDescription: {
    fontSize: 16,
    color: '#64748B',
    lineHeight: 24,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tipBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#0EA5E9',
    marginRight: 12,
  },
  tipText: {
    flex: 1,
    fontSize: 16,
    color: '#64748B',
    lineHeight: 24,
  },
  precautionItem: {
    marginBottom: 12,
  },
  precautionText: {
    fontSize: 16,
    color: '#EF4444',
    lineHeight: 24,
  },
});