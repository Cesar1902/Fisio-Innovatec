import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Search,
  Filter,
  Play,
  Clock,
  ChartBar as BarChart2,
  X,
} from 'lucide-react-native';

interface Exercise {
  id: string;
  name: string;
  duration: string;
  progress: number;
  completed: boolean;
  image: string;
  bodyPart: string;
  type: string;
  intensity: string;
  description: string;
}

export default function PatientExercisesScreen() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(
    null
  );
  const [filters, setFilters] = useState({
    bodyPart: '',
    type: '',
    intensity: '',
    duration: '',
  });

  const categories = ['Todos', 'Pendientes', 'Completados', 'Favoritos'];

  const exercises: Exercise[] = [
    {
      id: '1',
      name: 'Estiramiento de Hombros',
      duration: '15 min',
      progress: 75,
      completed: true,
      image:
        'https://images.unsplash.com/photo-1576678927484-cc907957088c?q=80&w=300&auto=format&fit=crop',
      bodyPart: 'Hombros',
      type: 'Estiramiento',
      intensity: 'Baja',
      description:
        'Un ejercicio diseñado para mejorar la movilidad y flexibilidad de los hombros, ayudando a reducir la tensión y prevenir lesiones.',
    },
    {
      id: '2',
      name: 'Ejercicios de Rodilla',
      duration: '20 min',
      progress: 0,
      completed: false,
      image:
        'https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?q=80&w=300&auto=format&fit=crop',
      bodyPart: 'Rodilla',
      type: 'Fortalecimiento',
      intensity: 'Media',
      description:
        'Serie de ejercicios específicamente diseñados para fortalecer los músculos alrededor de la rodilla y mejorar su estabilidad.',
    },
    {
      id: '3',
      name: 'Fortalecimiento Lumbar',
      duration: '10 min',
      progress: 30,
      completed: false,
      image:
        'https://images.unsplash.com/photo-1597452485669-2c7bb5fef90d?q=80&w=300&auto=format&fit=crop',
      bodyPart: 'Espalda',
      type: 'Fortalecimiento',
      intensity: 'Alta',
      description:
        'Ejercicios enfocados en fortalecer los músculos de la zona lumbar para prevenir dolores y mejorar la postura.',
    },
  ];

  const filterExercises = () => {
    return exercises.filter((exercise) => {
      // Filter by search query
      if (
        searchQuery &&
        !exercise.name.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }

      // Filter by category
      if (selectedCategory === 'Pendientes' && exercise.completed) return false;
      if (selectedCategory === 'Completados' && !exercise.completed)
        return false;

      // Filter by body part
      if (filters.bodyPart && exercise.bodyPart !== filters.bodyPart)
        return false;

      // Filter by type
      if (filters.type && exercise.type !== filters.type) return false;

      // Filter by intensity
      if (filters.intensity && exercise.intensity !== filters.intensity)
        return false;

      // Filter by duration
      if (filters.duration) {
        const duration = parseInt(exercise.duration);
        switch (filters.duration) {
          case 'short':
            return duration <= 15;
          case 'medium':
            return duration > 15 && duration <= 30;
          case 'long':
            return duration > 30;
        }
      }

      return true;
    });
  };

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
              <Text style={styles.filterSectionTitle}>Zona del cuerpo</Text>
              {['Hombros', 'Rodilla', 'Espalda', 'Cadera'].map((part) => (
                <TouchableOpacity
                  key={part}
                  style={[
                    styles.filterOption,
                    filters.bodyPart === part && styles.selectedFilterOption,
                  ]}
                  onPress={() => setFilters({ ...filters, bodyPart: part })}
                >
                  <Text
                    style={[
                      styles.filterOptionText,
                      filters.bodyPart === part &&
                        styles.selectedFilterOptionText,
                    ]}
                  >
                    {part}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Tipo de ejercicio</Text>
              {['Estiramiento', 'Fortalecimiento', 'Movilidad'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.filterOption,
                    filters.type === type && styles.selectedFilterOption,
                  ]}
                  onPress={() => setFilters({ ...filters, type: type })}
                >
                  <Text
                    style={[
                      styles.filterOptionText,
                      filters.type === type && styles.selectedFilterOptionText,
                    ]}
                  >
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Intensidad</Text>
              {['Baja', 'Media', 'Alta'].map((intensity) => (
                <TouchableOpacity
                  key={intensity}
                  style={[
                    styles.filterOption,
                    filters.intensity === intensity &&
                      styles.selectedFilterOption,
                  ]}
                  onPress={() =>
                    setFilters({ ...filters, intensity: intensity })
                  }
                >
                  <Text
                    style={[
                      styles.filterOptionText,
                      filters.intensity === intensity &&
                        styles.selectedFilterOptionText,
                    ]}
                  >
                    {intensity}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Duración</Text>
              {[
                { id: 'short', label: 'Corta (≤ 15 min)' },
                { id: 'medium', label: 'Media (15-30 min)' },
                { id: 'long', label: 'Larga (> 30 min)' },
              ].map((duration) => (
                <TouchableOpacity
                  key={duration.id}
                  style={[
                    styles.filterOption,
                    filters.duration === duration.id &&
                      styles.selectedFilterOption,
                  ]}
                  onPress={() =>
                    setFilters({ ...filters, duration: duration.id })
                  }
                >
                  <Text
                    style={[
                      styles.filterOptionText,
                      filters.duration === duration.id &&
                        styles.selectedFilterOptionText,
                    ]}
                  >
                    {duration.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <View style={styles.filterActions}>
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => {
                setFilters({
                  bodyPart: '',
                  type: '',
                  intensity: '',
                  duration: '',
                });
              }}
            >
              <Text style={styles.clearButtonText}>Limpiar filtros</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.applyButton}
              onPress={() => setShowFilters(false)}
            >
              <Text style={styles.applyButtonText}>Aplicar filtros</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const filteredExercises = filterExercises();

  const handleExercisePress = (exercise: Exercise) => {
    setSelectedExercise(exercise);
    setShowPreview(true);
  };

  const handleStartExercise = () => {
    if (selectedExercise) {
      setShowPreview(false);
      router.push(`/patient/exercises/${selectedExercise.id}`);
    }
  };

  const getIntensityStyle = (intensity: string) => {
    switch (intensity.toLowerCase()) {
      case 'baja':
        return {
          backgroundColor: '#D1FAE5', // verde claro
          color: '#065F46', // verde oscuro
        };
      case 'media':
        return {
          backgroundColor: '#FEF3C7', // amarillo claro
          color: '#92400E', // amarillo oscuro
        };
      case 'alta':
        return {
          backgroundColor: '#FEE2E2', // rojo claro
          color: '#991B1B', // rojo oscuro
        };
      default:
        return {
          backgroundColor: '#E5E7EB', // gris claro
          color: '#374151', // gris oscuro
        };
    }
  };

  const renderPreviewModal = () => {
    if (!selectedExercise) return null;

    return (
      <Modal
        visible={showPreview}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPreview(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.previewModalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity
                onPress={() => setShowPreview(false)}
                style={styles.closeButton}
              >
                <X size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <Image
              source={{ uri: selectedExercise.image }}
              style={styles.previewImage}
            />

            <View style={styles.previewContent}>
              <Text style={styles.previewTitle}>{selectedExercise.name}</Text>

              <View style={styles.previewStats}>
                <View style={styles.previewStat}>
                  <Clock size={20} color="#0EA5E9" />
                  <Text style={styles.previewStatText}>
                    {selectedExercise.duration}
                  </Text>
                </View>
                <View style={styles.previewStat}>
                  <Text style={styles.previewStatText}>
                    {selectedExercise.intensity}
                  </Text>
                </View>
                <View style={styles.previewStat}>
                  <Text style={styles.previewStatText}>
                    {selectedExercise.bodyPart}
                  </Text>
                </View>
              </View>

              <Text style={styles.previewDescription}>
                {selectedExercise.description}
              </Text>

              <TouchableOpacity
                style={styles.startButton}
                onPress={handleStartExercise}
              >
                <Play size={24} color="#FFFFFF" fill="#FFFFFF" />
                <Text style={styles.startButtonText}>Comenzar Ejercicio</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mis Ejercicios</Text>
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Search size={20} color="#94A3B8" />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar ejercicios..."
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
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryButton,
              selectedCategory === category && styles.selectedCategory,
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category && styles.selectedCategoryText,
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Clock size={24} color="#0EA5E9" />
          <View style={styles.statInfo}>
            <Text style={styles.statValue}>45 min</Text>
            <Text style={styles.statLabel}>Tiempo total</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <BarChart2 size={24} color="#0EA5E9" />
          <View style={styles.statInfo}>
            <Text style={styles.statValue}>85%</Text>
            <Text style={styles.statLabel}>Completado</Text>
          </View>
        </View>
      </View>

      <View style={styles.exercisesGrid}>
        {filteredExercises.map((exercise) => (
          <TouchableOpacity
            key={exercise.id}
            style={styles.exerciseCardSmall}
            onPress={() => handleExercisePress(exercise)}
          >
            <Image
              source={{ uri: exercise.image }}
              style={styles.exerciseImageSmall}
            />
            <View style={styles.exerciseInfoSmall}>
              <Text style={styles.exerciseNameSmall}>{exercise.name}</Text>
              <View style={styles.exerciseMeta}>
                <Text
                  style={[
                    styles.exerciseIntensity,
                    getIntensityStyle(exercise.intensity),
                  ]}
                >
                  {exercise.intensity}
                </Text>
                <Text style={styles.exerciseDuration}>{exercise.duration}</Text>
              </View>

              <View style={styles.progressContainerSmall}>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${exercise.progress}%` },
                    ]}
                  />
                </View>
                <Text style={styles.progressText}>{exercise.progress}%</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>
      {renderFilterModal()}
      {renderPreviewModal()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#0F172A',
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F0F9FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoriesContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  categoryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    marginRight: 12,
  },
  selectedCategory: {
    backgroundColor: '#0EA5E9',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
  },
  selectedCategoryText: {
    color: '#FFFFFF',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    gap: 12,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statInfo: {
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
  },
  statLabel: {
    fontSize: 14,
    color: '#64748B',
  },
  filterModalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0F172A',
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
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#F1F5F9',
  },
  selectedFilterOption: {
    backgroundColor: '#0EA5E9',
  },
  filterOptionText: {
    fontSize: 14,
    color: '#64748B',
  },
  selectedFilterOptionText: {
    color: '#FFFFFF',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  previewModalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '80%',
  },
  modalHeader: {
    position: 'absolute',
    top: 20,
    right: 20,
    zIndex: 1,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  previewImage: {
    width: '100%',
    height: '40%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  previewContent: {
    padding: 20,
  },
  previewTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 16,
  },
  previewStats: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 16,
  },
  previewStat: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 4,
  },
  previewStatText: {
    fontSize: 14,
    color: '#0EA5E9',
    fontWeight: '500',
  },
  previewDescription: {
    fontSize: 16,
    color: '#64748B',
    lineHeight: 24,
    marginBottom: 24,
  },
  startButton: {
    backgroundColor: '#0EA5E9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  exercisesGrid: {
    padding: 20,
  },
  exerciseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
    height: 160,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  exerciseImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  exerciseOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#0EA5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  exerciseInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 8,
  },
  exerciseDetails: {
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  exerciseDuration: {
    marginRight: 8,
    fontSize: 14,
    color: '#64748B',
  },
  progressContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#0EA5E9',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#0EA5E9',
    minWidth: 35,
  },
  exerciseCardSmall: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 16,
    height: 100,
  },

  exerciseImageSmall: {
    width: 100,
    height: '100%',
  },

  exerciseInfoSmall: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  exerciseIntensity: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: '600',
    alignSelf: 'flex-start',
    overflow: 'hidden',
  },

  exerciseNameSmall: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },

  exerciseMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  progressContainerSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },

  progressBar: {
    height: 4,
    flex: 1,
    marginLeft: 8, // 🔹 Esto lo separa de la duración
    marginRight: 8, // 🔹 Espacio a la derecha si lo necesitás
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
    overflow: 'hidden',
  },
});
