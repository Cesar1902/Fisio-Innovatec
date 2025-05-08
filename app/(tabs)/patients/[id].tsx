import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  ChevronLeft,
  ClipboardList,
  Dumbbell,
  Activity,
  Plus,
} from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useFocusEffect } from '@react-navigation/native';
import React from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface ProgressData {
  id: string;
  paciente_id: string;
  fecha: string;
  descripcion: string;
  nivel_dolor: number;
  movilidad: number;
  fuerza: number;
  notas: string;
}

export default function PatientDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState('progress');
  const [exercises, setExercises] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [patient, setPatient] = useState(null);
  const [progress, setProgress] = useState<ProgressData[]>([]);

  useFocusEffect(
    React.useCallback(() => {
      fetchPatientData();
    }, [])
  );
  const fetchPatientData = async () => {
    try {
      setLoading(true);
      console.log('Fetching data for patient ID:', id);

      const { data: patientData, error: patientError } = await supabase
        .from('pacientes')
        .select('*')
        .eq('id', id)
        .single();

      if (patientError) {
        console.error('Error fetching patient data:', patientError);
        throw patientError;
      }

      console.log('Patient data received:', patientData);

      const { data: progressData, error: progressError } = await supabase
        .from('progreso_paciente')
        .select('*')
        .eq('paciente_id', id)
        .order('fecha', { ascending: false });

      if (progressError) {
        console.error('Error fetching progress data:', progressError);
        throw progressError;
      }

      console.log('Progress data received:', progressData);
      console.log('Number of progress entries:', progressData?.length || 0);

      if (progressData && progressData.length > 0) {
        progressData.forEach((entry, index) => {
          console.log(`Progress Entry ${index + 1}:`, {
            fecha: entry.fecha,
            nivel_dolor: entry.nivel_dolor,
            movilidad: entry.movilidad,
            fuerza: entry.fuerza,
            descripcion: entry.descripcion,
            notas: entry.notas,
          });
        });
      } else {
        console.log('No progress entries found for this patient');
      }

      setPatient(patientData);
      setProgress(progressData || []);
    } catch (error) {
      console.error('Error in fetchPatientData:', error);
      Alert.alert('Error', 'No se pudieron cargar los datos del paciente');
    } finally {
      console.log('Setting loading to false');
      setLoading(false);
    }
  };

  const renderProgress = () => (
    <View style={styles.tabContent}>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() =>
          router.push({
            pathname: '/patients/progress',
            params: { patientId: id, patientName: patient?.nombre },
          })
        }
      >
        <Text style={styles.addButtonText}>+ Agregar Progreso</Text>
      </TouchableOpacity>

      {progress.length > 0 ? (
        progress.map((progressData, index) => (
          <View key={index} style={styles.progressEntry}>
            <Text style={styles.progressDate}>
              {format(new Date(progressData.fecha), "dd 'de' MMMM yyyy", {
                locale: es,
              })}
            </Text>
            {progressData.descripcion && (
              <Text style={styles.progressDescription}>
                {progressData.descripcion}
              </Text>
            )}
            <View style={styles.metricsContainer}>
              {/* Nivel de Dolor */}
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Dolor</Text>
                <View style={styles.metricBarContainer}>
                  <View style={styles.metricBar}>
                    <View
                      style={[
                        styles.metricFill,
                        {
                          width: `${(progressData.nivel_dolor / 10) * 100}%`,
                          backgroundColor: '#EF4444',
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.metricValue}>
                    {progressData.nivel_dolor}/10
                  </Text>
                </View>
              </View>

              {/* Movilidad */}
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Movilidad</Text>
                <View style={styles.metricBarContainer}>
                  <View style={styles.metricBar}>
                    <View
                      style={[
                        styles.metricFill,
                        {
                          width: `${(progressData.movilidad / 10) * 100}%`,
                          backgroundColor: '#0EA5E9',
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.metricValue}>
                    {progressData.movilidad}/10
                  </Text>
                </View>
              </View>

              {/* Fuerza */}
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Fuerza</Text>
                <View style={styles.metricBarContainer}>
                  <View style={styles.metricBar}>
                    <View
                      style={[
                        styles.metricFill,
                        {
                          width: `${(progressData.fuerza / 10) * 100}%`,
                          backgroundColor: '#10B981',
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.metricValue}>
                    {progressData.fuerza}/10
                  </Text>
                </View>
              </View>
            </View>
            {progressData.notas && (
              <Text style={styles.progressNotes}>{progressData.notas}</Text>
            )}
          </View>
        ))
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateTitle}>Sin registros de progreso</Text>
          <Text style={styles.emptyStateText}>
            Registra el progreso del paciente para ver su evolución
          </Text>
        </View>
      )}
    </View>
  );

  const renderExercises = () => (
    <View style={styles.tabContent}>
      <TouchableOpacity
        style={styles.assignExerciseButton}
        onPress={() =>
          router.push({
            pathname: '/patients/assign',
            params: { patientId: id, patientName: patient?.nombre },
          })
        }
      >
        <Plus size={24} color="#FFFFFF" />
        <Text style={styles.assignExerciseText}>Asignar Ejercicios</Text>
      </TouchableOpacity>

      {exercises.length > 0 ? (
        exercises.map((exercise, index) => (
          <View key={index} style={styles.exerciseCard}>
            <View style={styles.exerciseHeader}>
              <Text style={styles.exerciseName}>{exercise.nombre}</Text>
              <View
                style={[
                  styles.statusBadge,
                  exercise.completado
                    ? styles.completedBadge
                    : styles.pendingBadge,
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    exercise.completado
                      ? styles.completedText
                      : styles.pendingText,
                  ]}
                >
                  {exercise.completado ? 'Completado' : 'Pendiente'}
                </Text>
              </View>
            </View>
            <View style={styles.exerciseDetails}>
              <View style={styles.exerciseMetric}>
                <Text style={styles.metricLabel}>Series</Text>
                <Text style={styles.metricValue}>{exercise.series}</Text>
              </View>
              <View style={styles.exerciseMetric}>
                <Text style={styles.metricLabel}>Repeticiones</Text>
                <Text style={styles.metricValue}>{exercise.repeticiones}</Text>
              </View>
              {exercise.notas && (
                <Text style={styles.exerciseNotes}>{exercise.notas}</Text>
              )}
            </View>
          </View>
        ))
      ) : (
        <View style={styles.emptyState}>
          <Dumbbell size={48} color="#94A3B8" />
          <Text style={styles.emptyStateTitle}>Sin ejercicios asignados</Text>
          <Text style={styles.emptyStateText}>
            Asigna ejercicios al paciente para comenzar su rutina
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft size={24} color="#0EA5E9" />
          </TouchableOpacity>
          <Text style={styles.title}>{patient?.nombre}</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.patientSummary}>
          <Text style={styles.patientAge}>{patient?.edad} años</Text>
          <Text style={styles.patientCondition}>
            {patient?.evaluacion_fisica}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.historyButton}
        onPress={() =>
          router.push({
            pathname: '/patients/MedicalHistory',
            params: { id: id },
          })
        }
      >
        <ClipboardList size={20} color="#0EA5E9" />
        <Text style={styles.historyButtonText}>Ver Historial Médico</Text>
      </TouchableOpacity>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'progress' && styles.activeTab]}
          onPress={() => setActiveTab('progress')}
        >
          <Activity
            size={20}
            color={activeTab === 'progress' ? '#0EA5E9' : '#64748B'}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'progress' && styles.activeTabText,
            ]}
          >
            Progreso
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'exercises' && styles.activeTab]}
          onPress={() => setActiveTab('exercises')}
        >
          <Dumbbell
            size={20}
            color={activeTab === 'exercises' ? '#0EA5E9' : '#64748B'}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'exercises' && styles.activeTabText,
            ]}
          >
            Ejercicios
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {activeTab === 'progress' ? renderProgress() : renderExercises()}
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
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  patientSummary: {
    gap: 4,
  },
  patientAge: {
    fontSize: 16,
    color: '#64748B',
  },
  patientCondition: {
    fontSize: 16,
    color: '#0EA5E9',
    fontWeight: '500',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    gap: 8,
  },
  activeTab: {
    backgroundColor: '#F0F9FF',
  },
  tabText: {
    fontSize: 16,
    color: '#64748B',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#0EA5E9',
  },
  content: {
    flex: 1,
  },
  tabContent: {
    padding: 20,
  },
  progressEntry: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  progressDate: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
    marginBottom: 8,
  },
  progressDescription: {
    fontSize: 16,
    color: '#0F172A',
    marginBottom: 16,
  },
  metricsContainer: {
    gap: 12,
  },
  metricItem: {
    gap: 4,
  },
  metricLabel: {
    fontSize: 14,
    color: '#64748B',
  },
  metricBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metricBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  metricFill: {
    height: '100%',
    borderRadius: 4,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
    minWidth: 35,
  },
  progressNotes: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 12,
  },
  progressCreatedBy: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 8,
    fontStyle: 'italic',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 20,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },
  addButton: {
    backgroundColor: '#0EA5E9',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  assignExerciseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0EA5E9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    gap: 8,
  },
  assignExerciseText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  exerciseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  completedBadge: {
    backgroundColor: '#F0FDF4',
  },
  pendingBadge: {
    backgroundColor: '#F0F9FF',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  completedText: {
    color: '#10B981',
  },
  pendingText: {
    color: '#0EA5E9',
  },
  exerciseDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  exerciseMetric: {
    alignItems: 'center',
    gap: 4,
  },
  exerciseNotes: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 12,
  },
  historyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    padding: 12,
    backgroundColor: '#F0F9FF',
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginLeft: 20,
  },
  historyButtonText: {
    color: '#0EA5E9',
    fontSize: 16,
    fontWeight: '500',
  },
});
