import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Platform,
  Alert,
  Modal,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  ChevronLeft,
  Camera,
  Plus,
  X,
  Save,
  Activity,
  Dumbbell,
  Target,
} from 'lucide-react-native';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Slider from '@react-native-community/slider';
import { supabase } from '@/lib/supabase';

type ProgressData = {
  date: Date;
  description: string;
  painLevel: number;
  mobility: number;
  strength: number;
  rangeOfMotion: string;
  additionalNotes: string;
  images: string[];
};

const getProgressLevelInfo = (type: 'dolor' | 'positivo', value: number) => {
  let color = '';
  let label = '';

  const isDolor = type === 'dolor';

  if (value <= 3) {
    color = isDolor ? '#22C55E' : '#EF4444'; // verde para dolor bajo, rojo para progreso bajo
    label = isDolor ? 'Leve' : 'Bajo';
  } else if (value <= 6) {
    color = '#FACC15'; // amarillo
    label = isDolor ? 'Moderado' : 'Medio';
  } else {
    color = isDolor ? '#EF4444' : '#22C55E'; // rojo para dolor alto, verde para progreso alto
    label = isDolor ? 'Severo' : 'Alto';
  }

  return { color, label };
};

const getTrackColor = (val: number) => {
  if (val <= 3) return '#22C55E'; // verde
  if (val <= 6) return '#FACC15'; // amarillo
  return '#EF4444'; // rojo
};

export default function AddProgressScreen() {
  const router = useRouter();
  const [showConfirmation, setShowConfirmation] = useState(false);
  const { patientId, patientName } = useLocalSearchParams<{
    patientId: string;
    patientName: string;
  }>();
  const [progressData, setProgressData] = useState<ProgressData>({
    date: new Date(),
    description: '',
    painLevel: 0,
    mobility: 0,
    strength: 0,
    rangeOfMotion: '',
    additionalNotes: '',
    images: [],
  });

  const handleSave = async () => {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      console.error('El fisioterapeuta no está autenticado');
      Alert.alert('Error', 'No se pudo autenticar al fisioterapeuta.');
      return;
    }

    const fisioterapeutaId = user.id;
    const {
      painLevel,
      mobility,
      strength,
      rangeOfMotion,
      additionalNotes,
      description,
      images,
    } = progressData;

    const { data, error } = await supabase.from('progreso_paciente').insert([
      {
        paciente_id: patientId,
        nivel_dolor: painLevel,
        movilidad: mobility,
        fuerza: strength,
        notas: additionalNotes,
        descripcion: description,
        rango_movimiento: rangeOfMotion,
        imagenes: images,
        creado_por: fisioterapeutaId,
      },
    ]);

    if (error) {
      console.error('Error al guardar el progreso:', error);
      Alert.alert(
        'Error',
        'Ocurrió un error al guardar el progreso. Por favor intenta nuevamente.'
      );
      return;
    }

    console.log('Progreso guardado:', data);
    Alert.alert('Éxito', 'El progreso fue guardado exitosamente.', [
      {
        text: 'OK',
        onPress: () => router.back(),
      },
    ]);
    setShowConfirmation(true);
  };

  const renderConfirmationModal = () => (
    <Modal
      visible={showConfirmation}
      transparent
      animationType="fade"
      onRequestClose={() => setShowConfirmation(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>¡Progreso Asignado!</Text>
          <Text style={styles.modalText}>
            El progreso han sido asignado exitosamente a {patientName}.
          </Text>
          <TouchableOpacity
            style={styles.modalButton}
            onPress={() => {
              setShowConfirmation(false);
              router.back();
            }}
          >
            <Text style={styles.modalButtonText}>Aceptar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderSlider = (
    value: number,
    onChange: (value: number) => void,
    label: string
  ) => {
    const isDolor = label.toLowerCase().includes('dolor');
    const { color, label: levelLabel } = getProgressLevelInfo(
      isDolor ? 'dolor' : 'positivo',
      value
    );

    return (
      <View style={styles.sliderContainer}>
        <Text style={styles.scaleLabel}>{label}</Text>
        <Slider
          style={{ width: '100%', height: 40 }}
          minimumValue={0}
          maximumValue={10}
          step={1}
          minimumTrackTintColor={color}
          maximumTrackTintColor="#E2E8F0"
          thumbTintColor={color}
          value={value}
          onSlidingComplete={onChange}
        />
        <Text style={{ marginTop: 4, color, fontWeight: '600' }}>
          {levelLabel} ({value})
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft size={24} color="#0EA5E9" />
          </TouchableOpacity>
          <Text style={styles.title}>Registrar Progreso</Text>
          <TouchableOpacity onPress={handleSave}>
            <Save size={24} color="#0EA5E9" />
          </TouchableOpacity>
        </View>
        <Text style={styles.subtitle}>Paciente: {patientName}</Text>
        <Text style={styles.date}>
          {format(progressData.date, "d 'de' MMMM, yyyy", { locale: es })}
        </Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Descripción del Avance</Text>
          <TextInput
            style={styles.textArea}
            multiline
            numberOfLines={4}
            placeholder="Describe los avances observados en esta sesión..."
            value={progressData.description}
            onChangeText={(text) =>
              setProgressData({ ...progressData, description: text })
            }
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Métricas de Progreso</Text>
          <View style={styles.metricsContainer}>
            <View style={styles.metricCard}>
              <Activity size={24} color="#0EA5E9" />
              {renderSlider(
                progressData.painLevel,
                (value) =>
                  setProgressData({ ...progressData, painLevel: value }),
                'Nivel de Dolor'
              )}
            </View>

            <View style={styles.metricCard}>
              <Target size={24} color="#0EA5E9" />
              {renderSlider(
                progressData.mobility,
                (value) =>
                  setProgressData({ ...progressData, mobility: value }),
                'Movilidad'
              )}
            </View>

            <View style={styles.metricCard}>
              <Dumbbell size={24} color="#0EA5E9" />
              {renderSlider(
                progressData.strength,
                (value) =>
                  setProgressData({ ...progressData, strength: value }),
                'Fuerza Muscular'
              )}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rango de Movimiento (ROM)</Text>
          <TextInput
            style={styles.input}
            placeholder="Especifica los grados o rango de movimiento..."
            value={progressData.rangeOfMotion}
            onChangeText={(text) =>
              setProgressData({ ...progressData, rangeOfMotion: text })
            }
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Observaciones Adicionales</Text>
          <TextInput
            style={styles.textArea}
            multiline
            numberOfLines={4}
            placeholder="Agrega cualquier observación adicional relevante..."
            value={progressData.additionalNotes}
            onChangeText={(text) =>
              setProgressData({ ...progressData, additionalNotes: text })
            }
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Evidencia</Text>
          <View style={styles.imageSection}>
            <TouchableOpacity style={styles.addImageButton}>
              <Camera size={24} color="#0EA5E9" />
              <Text style={styles.addImageText}>Agregar Foto</Text>
            </TouchableOpacity>
            {progressData.images.map((image, index) => (
              <View key={index} style={styles.imageContainer}>
                <Image source={{ uri: image }} style={styles.image} />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() =>
                    setProgressData({
                      ...progressData,
                      images: progressData.images.filter((_, i) => i !== index),
                    })
                  }
                >
                  <X size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Guardar Progreso</Text>
        </TouchableOpacity>
      </View>

      {renderConfirmationModal()}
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
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1F2937',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 5,
  },
  date: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 5,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  textArea: {
    height: 120,
    padding: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricCard: {
    flex: 1,
    padding: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginRight: 10,
  },
  sliderContainer: {
    marginTop: 12,
  },
  scaleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  input: {
    padding: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  imageSection: {
    marginTop: 10,
  },
  addImageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0EA5E9',
    padding: 10,
    borderRadius: 8,
  },
  addImageText: {
    marginLeft: 10,
    color: '#FFFFFF',
    fontSize: 16,
  },
  imageContainer: {
    position: 'relative',
    marginTop: 10,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 8,
    marginRight: 10,
  },
  removeImageButton: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#EF4444',
    borderRadius: 50,
    padding: 5,
  },
  saveButton: {
    backgroundColor: '#0EA5E9',
    borderRadius: 11,
    padding: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 16,
  },
  modalText: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 24,
  },
  modalButton: {
    backgroundColor: '#0EA5E9',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
});
