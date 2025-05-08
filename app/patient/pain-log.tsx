import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Save } from 'lucide-react-native';
import Slider from '@react-native-community/slider';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const painLocations = [
  'Cabeza',
  'Cuello',
  'Hombros',
  'Espalda Alta',
  'Espalda Baja',
  'Brazos',
  'Codos',
  'Muñecas',
  'Manos',
  'Cadera',
  'Rodillas',
  'Tobillos',
  'Pies',
];

const recentActivities = [
  'Reposo',
  'Caminar',
  'Ejercicio Ligero',
  'Ejercicio Intenso',
  'Trabajo',
  'Dormir',
  'Actividades Diarias',
];

export default function PainLogScreen() {
  const router = useRouter();
  const [painLevel, setPainLevel] = useState(0);
const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
const [customLocation, setCustomLocation] = useState('');
const [customActivity, setCustomActivity] = useState('');
  const [notes, setNotes] = useState('');

const toggleSelection = (item: string, current: string[], setCurrent: (val: string[]) => void) => {
  if (current.includes(item)) {
    setCurrent(current.filter(i => i !== item));
  } else {
    setCurrent([...current, item]);
  }
};
  
  const getPainLevelInfo = (value: number) => {
    let color = '';
    let label = '';

    if (value <= 3) {
      color = '#22C55E';
      label = 'Leve';
    } else if (value <= 6) {
      color = '#FACC15';
      label = 'Moderado';
    } else {
      color = '#EF4444';
      label = 'Severo';
    }

    return { color, label };
  };

  const handleSave = () => {
  const finalLocations = selectedLocations.includes('Otra')
    ? [...selectedLocations.filter((loc) => loc !== 'Otra'), customLocation]
    : selectedLocations;

  const finalActivities = selectedActivities.includes('Otra')
    ? [...selectedActivities.filter((act) => act !== 'Otra'), customActivity]
    : selectedActivities;

  console.log({
    date: new Date(),
    painLevel,
    locations: finalLocations,
    activities: finalActivities,
    notes,
  });
  router.back();
};

  const { color: painColor, label: painLabel } = getPainLevelInfo(painLevel);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft size={24} color="#0EA5E9" />
          </TouchableOpacity>
          <Text style={styles.title}>Registro de Dolor</Text>
          <TouchableOpacity onPress={handleSave}>
            <Save size={24} color="#0EA5E9" />
          </TouchableOpacity>
        </View>
        <Text style={styles.date}>
          {format(new Date(), "EEEE, d 'de' MMMM", { locale: es })}
        </Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>¿Cuánto dolor sientes?</Text>
          <View style={styles.painLevelContainer}>
            <Slider
              style={{ width: '100%', height: 40 }}
              minimumValue={0}
              maximumValue={10}
              step={1}
              minimumTrackTintColor={painColor}
              maximumTrackTintColor="#E2E8F0"
              thumbTintColor={painColor}
              value={painLevel}
              onSlidingComplete={setPainLevel}
            />
            <View style={styles.painLevelInfo}>
              <Text style={[styles.painLevelLabel, { color: painColor }]}>
                {painLabel}
              </Text>
              <Text style={[styles.painLevelValue, { color: painColor }]}>
                {painLevel}/10
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
  <Text style={styles.sectionTitle}>¿Dónde te duele?</Text>
  <View style={styles.locationGrid}>
    {[...painLocations, 'Otra'].map((location) => (
      <TouchableOpacity
        key={location}
        style={[
          styles.locationButton,
          selectedLocations.includes(location) && styles.selectedLocationButton,
        ]}
        onPress={() => toggleSelection(location, selectedLocations, setSelectedLocations)}
      >
        <Text
          style={[
            styles.locationButtonText,
            selectedLocations.includes(location) && styles.selectedLocationButtonText,
          ]}
        >
          {location}
        </Text>
      </TouchableOpacity>
    ))}
  </View>
  {selectedLocations.includes('Otra') && (
    <TextInput
      style={styles.notesInput}
      placeholder="Especifica otra ubicación..."
      value={customLocation}
      onChangeText={setCustomLocation}
    />
  )}
</View>

        <View style={styles.section}>
  <Text style={styles.sectionTitle}>Actividad Reciente</Text>
  <View style={styles.activityGrid}>
    {[...recentActivities, 'Otra'].map((activity) => (
      <TouchableOpacity
        key={activity}
        style={[
          styles.activityButton,
          selectedActivities.includes(activity) && styles.selectedActivityButton,
        ]}
        onPress={() => toggleSelection(activity, selectedActivities, setSelectedActivities)}
      >
        <Text
          style={[
            styles.activityButtonText,
            selectedActivities.includes(activity) && styles.selectedActivityButtonText,
          ]}
        >
          {activity}
        </Text>
      </TouchableOpacity>
    ))}
  </View>
  {selectedActivities.includes('Otra') && (
    <TextInput
      style={styles.notesInput}
      placeholder="Especifica otra actividad..."
      value={customActivity}
      onChangeText={setCustomActivity}
    />
  )}
</View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notas Adicionales</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="¿Algo más que quieras agregar?"
            multiline
            numberOfLines={4}
            value={notes}
            onChangeText={setNotes}
            textAlignVertical="top"
          />
        </View>
      </ScrollView>

      <TouchableOpacity
        style={[
          styles.submitButton,
          (
  selectedLocations.length === 0 ||
  (selectedLocations.includes('Otra') && customLocation.trim() === '') ||
  selectedActivities.length === 0 ||
  (selectedActivities.includes('Otra') && customActivity.trim() === '')
) && styles.disabledButton,
        ]}
        onPress={handleSave}
        disabled={
  selectedLocations.length === 0 ||
  (selectedLocations.includes('Otra') && customLocation.trim() === '') ||
  selectedActivities.length === 0 ||
  (selectedActivities.includes('Otra') && customActivity.trim() === '')
}
      >
        <Text style={styles.submitButtonText}>Enviar Registro de Hoy</Text>
      </TouchableOpacity>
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
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  date: {
    fontSize: 16,
    color: '#64748B',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 16,
  },
  painLevelContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
  },
  painLevelInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  painLevelLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  painLevelValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  locationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  locationButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
  },
  selectedLocationButton: {
    backgroundColor: '#0EA5E9',
  },
  locationButtonText: {
    fontSize: 14,
    color: '#64748B',
  },
  selectedLocationButtonText: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  activityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  activityButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
  },
  selectedActivityButton: {
    backgroundColor: '#0EA5E9',
  },
  activityButtonText: {
    fontSize: 14,
    color: '#64748B',
  },
  selectedActivityButtonText: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  notesInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    height: 120,
    fontSize: 16,
    color: '#0F172A',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  submitButton: {
    backgroundColor: '#0EA5E9',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#CBD5E1',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});