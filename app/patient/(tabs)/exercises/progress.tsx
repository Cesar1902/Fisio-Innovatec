import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, Save } from 'lucide-react-native';
import Slider from '@react-native-community/slider';
import { supabase } from '@/lib/supabase';

export default function AddProgressScreen() {
  const router = useRouter();
  const { patientId, patientName } = useLocalSearchParams<{ patientId: string; patientName: string }>();
  const [loading, setLoading] = useState(false);
  const [progressData, setProgressData] = useState({
    painLevel: 0,
    mobility: 0,
    strength: 0,
    notes: '',
  });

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

  const handleSave = async () => {
    if (loading) return;
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      // Save progress entry
      const { error: progressError } = await supabase
        .from('progreso_paciente')
        .insert({
          paciente_id: patientId,
          nivel_dolor: progressData.painLevel,
          movilidad: progressData.mobility,
          fuerza: progressData.strength,
          notas: progressData.notes,
          creado_por: user.id
        });

      if (progressError) throw progressError;

      // Calculate and update overall progress
      const overallProgress = Math.round(
        ((10 - progressData.painLevel) + progressData.mobility + progressData.strength) / 3 * 10
      );

      const { error: updateError } = await supabase
        .from('pacientes')
        .update({ progreso: overallProgress })
        .eq('id', patientId);

      if (updateError) throw updateError;

      Alert.alert(
        'Éxito',
        'Progreso guardado correctamente',
        [
          {
            text: 'OK',
            onPress: () => router.back()
          }
        ]
      );
    } catch (error) {
      console.error('Error saving progress:', error);
      Alert.alert('Error', 'No se pudo guardar el progreso');
    } finally {
      setLoading(false);
    }
  };

  const { color: painColor, label: painLabel } = getPainLevelInfo(progressData.painLevel);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft size={24} color="#0EA5E9" />
          </TouchableOpacity>
          <Text style={styles.title}>Registrar Progreso</Text>
          <TouchableOpacity onPress={handleSave} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#0EA5E9" />
            ) : (
              <Save size={24} color="#0EA5E9" />
            )}
          </TouchableOpacity>
        </View>
        <Text style={styles.subtitle}>Paciente: {patientName}</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nivel de Dolor</Text>
          <View style={styles.sliderContainer}>
            <Slider
              style={{ width: '100%', height: 40 }}
              minimumValue={0}
              maximumValue={10}
              step={1}
              minimumTrackTintColor={painColor}
              maximumTrackTintColor="#E2E8F0"
              thumbTintColor={painColor}
              value={progressData.painLevel}
              onValueChange={(value) => setProgressData(prev => ({ ...prev, painLevel: value }))}
            />
            <View style={styles.sliderInfo}>
              <Text style={[styles.sliderLabel, { color: painColor }]}>{painLabel}</Text>
              <Text style={[styles.sliderValue, { color: painColor }]}>{progressData.painLevel}/10</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Movilidad</Text>
          <View style={styles.sliderContainer}>
            <Slider
              style={{ width: '100%', height: 40 }}
              minimumValue={0}
              maximumValue={10}
              step={1}
              minimumTrackTintColor="#0EA5E9"
              maximumTrackTintColor="#E2E8F0"
              thumbTintColor="#0EA5E9"
              value={progressData.mobility}
              onValueChange={(value) => setProgressData(prev => ({ ...prev, mobility: value }))}
            />
            <Text style={styles.sliderValue}>{progressData.mobility}/10</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fuerza</Text>
          <View style={styles.sliderContainer}>
            <Slider
              style={{ width: '100%', height: 40 }}
              minimumValue={0}
              maximumValue={10}
              step={1}
              minimumTrackTintColor="#0EA5E9"
              maximumTrackTintColor="#E2E8F0"
              thumbTintColor="#0EA5E9"
              value={progressData.strength}
              onValueChange={(value) => setProgressData(prev => ({ ...prev, strength: value }))}
            />
            <Text style={styles.sliderValue}>{progressData.strength}/10</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notas Adicionales</Text>
          <TextInput
            style={styles.notesInput}
            value={progressData.notes}
            onChangeText={(text) => setProgressData(prev => ({ ...prev, notes: text }))}
            placeholder="Agregar observaciones sobre el progreso..."
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>
      </ScrollView>

      <TouchableOpacity
        style={[styles.saveButton, loading && styles.disabledButton]}
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.saveButtonText}>Guardar Progreso</Text>
        )}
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
    paddingTop: 60,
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
  subtitle: {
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
  sliderContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
  },
  sliderInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  sliderLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  sliderValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0EA5E9',
  },
  notesInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    minHeight: 120,
    fontSize: 16,
    color: '#0F172A',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  saveButton: {
    backgroundColor: '#0EA5E9',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: '#CBD5E1',
  },
});