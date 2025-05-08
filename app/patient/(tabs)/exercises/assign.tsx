import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, Plus, Minus, Check } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';

interface ExerciseAssignment {
  sets: string;
  reps: string;
  notes: string;
}

export default function AssignExerciseScreen() {
  const router = useRouter();
  const { patientId, patientName } = useLocalSearchParams<{
    patientId: string;
    patientName: string;
  }>();
  const [selectedExercises, setSelectedExercises] = useState<
    Record<string, ExerciseAssignment>
  >({});
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [loading, setLoading] = useState(false);

  // Mock exercise data - In a real app, this would come from an API or database
  const exercises = [
    {
      id: '1',
      name: 'Estiramiento de Hombros',
      description: 'Ejercicio para mejorar la movilidad del hombro',
      image:
        'https://images.unsplash.com/photo-1576678927484-cc907957088c?q=80&w=300&auto=format&fit=crop',
      difficulty: 'Principiante',
      targetArea: 'Hombros',
      duration: '15 min',
    },
    {
      id: '2',
      name: 'Fortalecimiento de Rodilla',
      description:
        'Ejercicio para fortalecer los músculos alrededor de la rodilla',
      image:
        'https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?q=80&w=300&auto=format&fit=crop',
      difficulty: 'Intermedio',
      targetArea: 'Rodilla',
      duration: '20 min',
    },
    {
      id: '3',
      name: 'Ejercicios de Espalda',
      description: 'Ejercicio para aliviar el dolor de espalda',
      image:
        'https://images.unsplash.com/photo-1597452485669-2c7bb5fef90d?q=80&w=300&auto=format&fit=crop',
      difficulty: 'Avanzado',
      targetArea: 'Espalda',
      duration: '25 min',
    },
  ];

  const toggleExercise = (exerciseId: string) => {
    setSelectedExercises((prev) => {
      const newSelected = { ...prev };
      if (newSelected[exerciseId]) {
        delete newSelected[exerciseId];
      } else {
        newSelected[exerciseId] = {
          sets: '3',
          reps: '12',
          notes: '',
        };
      }
      return newSelected;
    });
  };

  const updateExerciseDetails = (
    exerciseId: string,
    field: keyof ExerciseAssignment,
    value: string
  ) => {
    setSelectedExercises((prev) => ({
      ...prev,
      [exerciseId]: {
        ...prev[exerciseId],
        [field]: value,
      },
    }));
  };

  const handleAssign = async () => {
    if (loading) return;
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      // Create exercise assignments
      const exercisePromises = Object.entries(selectedExercises).map(([exerciseId, details]) => {
        const exercise = exercises.find(e => e.id === exerciseId);
        if (!exercise) return null;

        return supabase
          .from('ejercicios_asignados')
          .insert({
            paciente_id: patientId,
            nombre: exercise.name,
            descripcion: exercise.description,
            series: parseInt(details.sets),
            repeticiones: parseInt(details.reps),
            notas: details.notes,
            creado_por: user.id
          });
      });

      await Promise.all(exercisePromises);

      // Update patient's assigned exercises count
      const { data: patient } = await supabase
        .from('pacientes')
        .select('ejercicios_asignados')
        .eq('id', patientId)
        .single();

      const currentCount = patient?.ejercicios_asignados || 0;
      const newCount = currentCount + Object.keys(selectedExercises).length;

      await supabase
        .from('pacientes')
        .update({ ejercicios_asignados: newCount })
        .eq('id', patientId);

      Alert.alert(
        'Éxito',
        'Ejercicios asignados correctamente',
        [
          {
            text: 'OK',
            onPress: () => router.back()
          }
        ]
      );
    } catch (error) {
      console.error('Error assigning exercises:', error);
      Alert.alert('Error', 'No se pudieron asignar los ejercicios');
    } finally {
      setLoading(false);
    }
  };

  // ... Rest of your component code remains the same ...
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft size={24} color="#0EA5E9" />
          </TouchableOpacity>
          <Text style={styles.title}>Asignar Ejercicios</Text>
          <View style={{ width: 24 }} />
        </View>
        <Text style={styles.subtitle}>Paciente: {patientName}</Text>
      </View>

      <ScrollView style={styles.content}>
        {exercises.map((exercise) => (
          <View key={exercise.id} style={styles.exerciseCard}>
            <TouchableOpacity
              style={styles.exerciseHeader}
              onPress={() => toggleExercise(exercise.id)}
            >
              <View style={styles.exerciseInfo}>
                <Text style={styles.exerciseName}>{exercise.name}</Text>
                <Text style={styles.exerciseDetail}>{exercise.targetArea}</Text>
                <Text style={styles.exerciseDetail}>{exercise.difficulty}</Text>
              </View>
              <View
                style={[
                  styles.checkbox,
                  selectedExercises[exercise.id] && styles.checkboxSelected,
                ]}
              >
                {selectedExercises[exercise.id] && (
                  <Check size={16} color="#FFFFFF" />
                )}
              </View>
            </TouchableOpacity>

            {selectedExercises[exercise.id] && (
              <View style={styles.exerciseDetails}>
                <View style={styles.detailRow}>
                  <View style={styles.detailInput}>
                    <Text style={styles.detailLabel}>Series</Text>
                    <View style={styles.counterContainer}>
                      <TouchableOpacity
                        onPress={() => {
                          const currentValue = parseInt(
                            selectedExercises[exercise.id].sets
                          );
                          if (currentValue > 1) {
                            updateExerciseDetails(
                              exercise.id,
                              'sets',
                              (currentValue - 1).toString()
                            );
                          }
                        }}
                      >
                        <Minus size={20} color="#0EA5E9" />
                      </TouchableOpacity>
                      <TextInput
                        style={styles.counterInput}
                        value={selectedExercises[exercise.id].sets}
                        onChangeText={(value) =>
                          updateExerciseDetails(exercise.id, 'sets', value)
                        }
                        keyboardType="numeric"
                      />
                      <TouchableOpacity
                        onPress={() => {
                          const currentValue = parseInt(
                            selectedExercises[exercise.id].sets
                          );
                          updateExerciseDetails(
                            exercise.id,
                            'sets',
                            (currentValue + 1).toString()
                          );
                        }}
                      >
                        <Plus size={20} color="#0EA5E9" />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.detailInput}>
                    <Text style={styles.detailLabel}>Repeticiones</Text>
                    <View style={styles.counterContainer}>
                      <TouchableOpacity
                        onPress={() => {
                          const currentValue = parseInt(
                            selectedExercises[exercise.id].reps
                          );
                          if (currentValue > 1) {
                            updateExerciseDetails(
                              exercise.id,
                              'reps',
                              (currentValue - 1).toString()
                            );
                          }
                        }}
                      >
                        <Minus size={20} color="#0EA5E9" />
                      </TouchableOpacity>
                      <TextInput
                        style={styles.counterInput}
                        value={selectedExercises[exercise.id].reps}
                        onChangeText={(value) =>
                          updateExerciseDetails(exercise.id, 'reps', value)
                        }
                        keyboardType="numeric"
                      />
                      <TouchableOpacity
                        onPress={() => {
                          const currentValue = parseInt(
                            selectedExercises[exercise.id].reps
                          );
                          updateExerciseDetails(
                            exercise.id,
                            'reps',
                            (currentValue + 1).toString()
                          );
                        }}
                      >
                        <Plus size={20} color="#0EA5E9" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                <View style={styles.notesContainer}>
                  <Text style={styles.detailLabel}>Notas adicionales</Text>
                  <TextInput
                    style={styles.notesInput}
                    value={selectedExercises[exercise.id].notes}
                    onChangeText={(value) =>
                      updateExerciseDetails(exercise.id, 'notes', value)
                    }
                    placeholder="Agregar instrucciones específicas..."
                    multiline
                  />
                </View>
              </View>
            )}
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity
        style={[
          styles.assignButton,
          (Object.keys(selectedExercises).length === 0 || loading) &&
            styles.disabledButton,
        ]}
        onPress={handleAssign}
        disabled={Object.keys(selectedExercises).length === 0 || loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.assignButtonText}>
            Asignar {Object.keys(selectedExercises).length} ejercicios
          </Text>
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
    marginBottom: 8,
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
  exerciseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  exerciseImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    marginRight: 16,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  exerciseDetail: {
    fontSize: 14,
    color: '#64748B',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#CBD5E1',
  },
  checkboxSelected: {
    backgroundColor: '#0EA5E9',
    borderColor: '#0EA5E9',
  },
  exerciseDetails: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  detailRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  detailInput: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 8,
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 8,
  },
  counterInput: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    color: '#0F172A',
    paddingHorizontal: 8,
  },
  notesContainer: {
    marginTop: 8,
  },
  notesInput: {
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 12,
    height: 80,
    textAlignVertical: 'top',
  },
  footer: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  assignButton: {
    backgroundColor: '#0EA5E9',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  assignButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: '#CBD5E1',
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
});
