import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ChevronLeft,
  Star,
  MapPin,
  Clock,
  Users,
  MessageSquare,
  Calendar,
  X,
} from 'lucide-react-native';

export default function PhysioDetailsScreen() {
  const router = useRouter();
  const [showUnlinkModal, setShowUnlinkModal] = useState(false);

  // Mock data - In a real app, this would come from your backend
  const physio = {
    id: '1',
    name: 'Dr. Gabriel Sánchez',
    specialty: 'Rehabilitación Deportiva',
    experience: '15 años de experiencia',
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=200&auto=format&fit=crop',
    rating: 4.8,
    totalPatients: 120,
    location: {
      name: 'Clínica San Rafael',
      address: 'Av. Principal #123, Ciudad',
    },
    schedule: {
      days: 'Lunes a Viernes',
      hours: '9:00 AM - 6:00 PM',
    },
    about: 'Especialista en rehabilitación deportiva y tratamiento de lesiones musculoesqueléticas. Experiencia en recuperación post-quirúrgica y terapia manual.',
    education: [
      'Doctorado en Fisioterapia, Universidad Nacional',
      'Especialización en Rehabilitación Deportiva',
      'Certificación en Terapia Manual Ortopédica',
    ],
  };

  const handleUnlink = () => {
    Alert.alert(
      'Desvincular Fisioterapeuta',
      '¿Estás seguro que deseas desvincular a este fisioterapeuta? Esta acción no se puede deshacer.',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Desvincular',
          style: 'destructive',
          onPress: () => {
            // Here you would make an API call to unlink the physiotherapist
            router.replace('/patient?unlinked=1');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ChevronLeft size={24} color="#0EA5E9" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.profileSection}>
          <Image source={{ uri: physio.image }} style={styles.profileImage} />
          <Text style={styles.name}>{physio.name}</Text>
          <Text style={styles.specialty}>{physio.specialty}</Text>
          <Text style={styles.experience}>{physio.experience}</Text>

          <View style={styles.ratingContainer}>
            <Star size={20} color="#FCD34D" fill="#FCD34D" />
            <Text style={styles.rating}>{physio.rating}</Text>
            <Text style={styles.ratingCount}>({physio.totalPatients} pacientes)</Text>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Users size={24} color="#0EA5E9" />
            <Text style={styles.statValue}>{physio.totalPatients}</Text>
            <Text style={styles.statLabel}>Pacientes</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Calendar size={24} color="#0EA5E9" />
            <Text style={styles.statValue}>150+</Text>
            <Text style={styles.statLabel}>Consultas</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Star size={24} color="#0EA5E9" />
            <Text style={styles.statValue}>{physio.rating}</Text>
            <Text style={styles.statLabel}>Valoración</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ubicación</Text>
          <View style={styles.locationContainer}>
            <MapPin size={20} color="#0EA5E9" />
            <View>
              <Text style={styles.locationName}>{physio.location.name}</Text>
              <Text style={styles.locationAddress}>{physio.location.address}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Horario de Atención</Text>
          <View style={styles.scheduleContainer}>
            <Clock size={20} color="#0EA5E9" />
            <View>
              <Text style={styles.scheduleText}>{physio.schedule.days}</Text>
              <Text style={styles.scheduleText}>{physio.schedule.hours}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Acerca de</Text>
          <Text style={styles.aboutText}>{physio.about}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Educación</Text>
          {physio.education.map((item, index) => (
            <Text key={index} style={styles.educationItem}>• {item}</Text>
          ))}
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.unlinkButton}
            onPress={handleUnlink}
          >
            <Text style={styles.unlinkButtonText}>Desvincular Fisioterapeuta</Text>
          </TouchableOpacity>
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
  },
  content: {
    flex: 1,
  },
  profileSection: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 4,
  },
  specialty: {
    fontSize: 16,
    color: '#0EA5E9',
    marginBottom: 4,
  },
  experience: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 12,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rating: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  ratingCount: {
    fontSize: 14,
    color: '#64748B',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginTop: 1,
    marginBottom: 20,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  statLabel: {
    fontSize: 14,
    color: '#64748B',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 20,
  },
  section: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 16,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  locationName: {
    fontSize: 16,
    color: '#0F172A',
    marginBottom: 4,
  },
  locationAddress: {
    fontSize: 14,
    color: '#64748B',
  },
  scheduleContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  scheduleText: {
    fontSize: 16,
    color: '#0F172A',
    marginBottom: 4,
  },
  aboutText: {
    fontSize: 16,
    color: '#64748B',
    lineHeight: 24,
  },
  educationItem: {
    fontSize: 16,
    color: '#64748B',
    marginBottom: 8,
    lineHeight: 24,
  },
  actionButtons: {
    padding: 20,
    gap: 12,
  },
  messageButton: {
    backgroundColor: '#0EA5E9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  messageButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  unlinkButton: {
    backgroundColor: '#FEE2E2',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  unlinkButtonText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '600',
  },
});