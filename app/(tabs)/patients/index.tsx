import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Search,
  Filter,
  CircleUser as UserCircle2,
  X,
  Check,
  Plus,
} from 'lucide-react-native';
import { supabase } from '../../../lib/supabase';
import { useFocusEffect } from '@react-navigation/native';
import React from 'react';

export default function PatientsScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState([]);
  const [filters, setFilters] = useState({
    ageRanges: [] as string[],
    genders: [] as string[],
  });

  useFocusEffect(
    React.useCallback(() => {
      fetchPatients();
    }, [])
  );

  const fetchPatients = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      console.log('User ID:', user?.id); // Verifica si el ID del usuario estpresente*/
      if (!user) {
        Alert.alert('No se encontró usuario');
        return;
      }
      const { data, error } = await supabase
        .from('pacientes')
        .select('*')
        .eq('creado_por', user.id);

      console.log('Fetched patients (only pacientes):', data);

      console.log('Fetched patients with user ID:', data); // Verifica si los pacientes están siendo devueltos*/

      const processedPatients = data.map((patient) => {
        const appointments = patient.citas || [];
        const physioAppointments = appointments.filter(
          (apt) => apt.fisioterapeuta_id === user.id
        );
        const nextAppointment = physioAppointments
          .filter((apt) => apt.estado !== 'cancelada')
          .sort(
            (a, b) =>
              new Date(a.fecha_hora).getTime() -
              new Date(b.fecha_hora).getTime()
          )
          .find((apt) => new Date(apt.fecha_hora) > new Date());

        return {
          ...patient,
          nextAppointment: nextAppointment || null,
          progress: patient.progreso || 0,
          exercisesCount: patient.ejercicios_asignados || 0,
        };
      });

      setPatients(processedPatients);
    } catch (error) {
      console.error('Error fetching patients:', error);
      Alert.alert('Error', 'No se pudieron cargar los pacientes');
    } finally {
      setLoading(false);
    }
  };
  const toggleFilter = (category: keyof typeof filters, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [category]: prev[category].includes(value)
        ? prev[category].filter((item) => item !== value)
        : [...prev[category], value],
    }));
  };

  const filteredPatients = patients.filter((patient) => {
    // Buscar por nombre
    const matchesSearch = patient.nombre
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    // Filtro por rango de edad
    if (filters.ageRanges.length > 0) {
      const matchesAge = filters.ageRanges.some((range) => {
        const [min, max] = range.split('-').map(Number);
        return patient.edad >= min && patient.edad <= (max || Infinity);
      });
      if (!matchesAge) return false;
    }

    // Filtro por género
    if (filters.genders.length > 0 && !filters.genders.includes(patient.sexo)) {
      return false;
    }

    return true;
  });

  const renderFilterModal = () => (
    <Modal
      visible={showFilters}
      transparent
      animationType="slide"
      onRequestClose={() => setShowFilters(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.filterModalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filtros</Text>
            <TouchableOpacity
              onPress={() => setShowFilters(false)}
              style={styles.closeButton}
            >
              <X size={24} color="#64748B" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.filterContent}>
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Rango de edad</Text>
              {[
                { label: '0-18 años', range: '0-18' },
                { label: '19-35 años', range: '19-35' },
                { label: '36-60 años', range: '36-60' },
                { label: '60+ años', range: '61-150' },
              ].map((range) => (
                <TouchableOpacity
                  key={range.range}
                  style={styles.filterOption}
                  onPress={() => toggleFilter('ageRanges', range.range)}
                >
                  <View
                    style={[
                      styles.checkbox,
                      filters.ageRanges.includes(range.range) &&
                        styles.checkboxChecked,
                    ]}
                  >
                    {filters.ageRanges.includes(range.range) && (
                      <Check size={16} color="#FFFFFF" />
                    )}
                  </View>
                  <Text style={styles.filterOptionText}>{range.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Género</Text>
              {['hombre', 'mujer', 'no especificado'].map((gender) => (
                <TouchableOpacity
                  key={gender}
                  style={styles.filterOption}
                  onPress={() => toggleFilter('genders', gender)}
                >
                  <View
                    style={[
                      styles.checkbox,
                      filters.genders.includes(gender) &&
                        styles.checkboxChecked,
                    ]}
                  >
                    {filters.genders.includes(gender) && (
                      <Check size={16} color="#FFFFFF" />
                    )}
                  </View>
                  <Text style={styles.filterOptionText}>
                    {gender.charAt(0).toUpperCase() + gender.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <View style={styles.filterActions}>
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() =>
                setFilters({
                  ageRanges: [],
                  genders: [],
                })
              }
            >
              <Text style={styles.clearButtonText}>Limpiar filtros</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.applyButton}
              onPress={() => setShowFilters(false)}
            >
              <Text style={styles.applyButtonText}>Aplicar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#0EA5E9" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Pacientes</Text>
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Search size={20} color="#94A3B8" />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar pacientes..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => setShowFilters(true)}
          >
            <Filter size={20} color="#0EA5E9" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push('/PatientsRegister/Register')}
          >
            <Plus size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content}>
        {filteredPatients.length > 0 ? (
          filteredPatients.map((patient) => (
            <TouchableOpacity
              key={patient.id}
              style={styles.patientCard}
              onPress={() => router.push(`/patients/${patient.id}`)}
            >
              <View style={styles.patientInfo}>
                {patient.image ? (
                  <Image
                    source={{ uri: patient.image }}
                    style={styles.patientImage}
                  />
                ) : (
                  <UserCircle2 size={50} color="#94A3B8" />
                )}
                <View style={styles.patientDetails}>
                  <Text style={styles.patientName}>{patient.nombre}</Text>
                  <Text style={styles.patientAge}>{patient.edad} años</Text>
                  <Text style={styles.patientCondition}>
                    {patient.evaluacion_fisica || 'Sin evaluación'}
                  </Text>
                </View>
              </View>

              <View style={styles.appointmentInfo}>
                <Text style={styles.nextAppointment}>Próxima cita:</Text>
                <Text style={styles.appointmentDate}>
                  {patient.nextAppointment
                    ? new Date(
                        patient.nextAppointment.fecha_hora
                      ).toLocaleDateString()
                    : 'No programada'}
                </Text>
                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${patient.progress}%` },
                      ]}
                    />
                  </View>
                  <Text style={styles.progressText}>{patient.progress}%</Text>
                </View>
                {patient.exercisesCount > 0 ? (
                  <Text style={styles.exercisesCount}>
                    {patient.exercisesCount} ejercicios asignados
                  </Text>
                ) : (
                  <Text style={styles.noExercises}>
                    Sin ejercicios asignados
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyState}>
            <UserCircle2 size={48} color="#94A3B8" />
            <Text style={styles.emptyStateTitle}>No hay pacientes</Text>
            <Text style={styles.emptyStateText}>
              Agrega tu primer paciente presionando el botón +
            </Text>
          </View>
        )}
      </ScrollView>

      {renderFilterModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingHorizontal: 16,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#0F172A',
    paddingVertical: 12,
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F0F9FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#0EA5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  patientCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  patientInfo: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  patientImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  patientDetails: {
    flex: 1,
    marginLeft: 16,
  },
  patientName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  patientAge: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 4,
  },
  patientCondition: {
    fontSize: 14,
    color: '#0EA5E9',
    fontWeight: '500',
  },
  appointmentInfo: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 16,
  },
  nextAppointment: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 4,
  },
  appointmentDate: {
    fontSize: 16,
    color: '#0F172A',
    fontWeight: '500',
    marginBottom: 12,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#0EA5E9',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#0EA5E9',
    fontWeight: '500',
  },
  exercisesCount: {
    fontSize: 14,
    color: '#10B981',
  },
  noExercises: {
    fontSize: 14,
    color: '#64748B',
    fontStyle: 'italic',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  filterModalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0F172A',
  },
  closeButton: {
    padding: 4,
  },
  filterContent: {
    marginBottom: 20,
  },
  filterSection: {
    marginBottom: 24,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 12,
  },
  filterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#0EA5E9',
    borderColor: '#0EA5E9',
  },
  filterOptionText: {
    fontSize: 16,
    color: '#0F172A',
  },
  filterActions: {
    flexDirection: 'row',
    gap: 12,
  },
  clearButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748B',
  },
  applyButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#0EA5E9',
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
