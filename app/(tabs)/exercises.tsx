import { useState, useEffect } from 'react';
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
import { Search, Filter, Play, X } from 'lucide-react-native';

export default function ExercisesScreen() {
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    bodyPart: '',
    difficulty: '',
    duration: '',
  });
  const [filteredExercises, setFilteredExercises] = useState([]);

  const categories = [
    'Todos',
    'Estiramientos',
    'Fuerza',
    'Movilidad',
    'Recuperación',
  ];

  const exercises = [
    {
      name: 'Movilidad de Hombros',
      duration: '15 min',
      level: 'Principiante',
      image:
        'https://images.unsplash.com/photo-1576678927484-cc907957088c?q=80&w=300&auto=format&fit=crop',
      category: 'Movilidad',
      bodyPart: 'Hombros',
    },
    {
      name: 'Fortalecimiento de Espalda Baja',
      duration: '20 min',
      level: 'Intermedio',
      image:
        'https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?q=80&w=300&auto=format&fit=crop',
      category: 'Fuerza',
      bodyPart: 'Espalda',
    },
    {
      name: 'Estiramiento de Flexores de Cadera',
      duration: '10 min',
      level: 'Principiante',
      image:
        'https://images.unsplash.com/photo-1597452485669-2c7bb5fef90d?q=80&w=300&auto=format&fit=crop',
      category: 'Estiramientos',
      bodyPart: 'Cadera',
    },
    {
      name: 'Recuperación de Rodilla',
      duration: '25 min',
      level: 'Avanzado',
      image:
        'https://images.unsplash.com/photo-1597452485669-2c7bb5fef90d?q=80&w=300&auto=format&fit=crop',
      category: 'Recuperación',
      bodyPart: 'Rodilla',
    },
  ];

  useEffect(() => {
    filterExercises();
  }, [searchQuery, selectedCategory, filters]);

  const filterExercises = () => {
    let filtered = [...exercises];

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter((exercise) =>
        exercise.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== 'Todos') {
      filtered = filtered.filter(
        (exercise) => exercise.category === selectedCategory
      );
    }

    // Filter by body part
    if (filters.bodyPart) {
      filtered = filtered.filter(
        (exercise) => exercise.bodyPart === filters.bodyPart
      );
    }

    // Filter by difficulty
    if (filters.difficulty) {
      filtered = filtered.filter(
        (exercise) => exercise.level === filters.difficulty
      );
    }

    // Filter by duration
    if (filters.duration) {
      filtered = filtered.filter((exercise) => {
        const duration = parseInt(exercise.duration);
        switch (filters.duration) {
          case 'short':
            return duration <= 15;
          case 'medium':
            return duration > 15 && duration <= 30;
          case 'long':
            return duration > 30;
          default:
            return true;
        }
      });
    }

    setFilteredExercises(filtered);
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
          <View style={styles.filterHeader}>
            <Text style={styles.filterTitle}>Filtros</Text>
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
              {['Hombros', 'Espalda', 'Cadera', 'Rodilla'].map((part) => (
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
              <Text style={styles.filterSectionTitle}>Nivel de dificultad</Text>
              {['Principiante', 'Intermedio', 'Avanzado'].map((level) => (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.filterOption,
                    filters.difficulty === level && styles.selectedFilterOption,
                  ]}
                  onPress={() => setFilters({ ...filters, difficulty: level })}
                >
                  <Text
                    style={[
                      styles.filterOptionText,
                      filters.difficulty === level &&
                        styles.selectedFilterOptionText,
                    ]}
                  >
                    {level}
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
                  difficulty: '',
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

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Biblioteca de Ejercicios</Text>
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

      <View style={styles.exercisesGrid}>
        {filteredExercises.map((exercise, index) => (
          <TouchableOpacity key={index} style={styles.exerciseCard}>
            <Image
              source={{ uri: exercise.image }}
              style={styles.exerciseImage}
            />
            <View style={styles.exerciseOverlay}>
              <TouchableOpacity style={styles.playButton}>
                <Play size={24} color="#FFFFFF" fill="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <View style={styles.exerciseInfo}>
              <Text style={styles.exerciseName}>{exercise.name}</Text>
              <View style={styles.exerciseDetails}>
                <Text style={styles.exerciseDuration}>{exercise.duration}</Text>
                <View style={styles.levelBadge}>
                  <Text style={styles.levelText}>{exercise.level}</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {renderFilterModal()}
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
  exercisesGrid: {
    padding: 20,
    gap: 20,
  },
  exerciseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 20,
  },
  exerciseImage: {
    width: '100%',
    height: 200,
  },
  exerciseOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(14, 165, 233, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  exerciseInfo: {
    padding: 16,
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 8,
  },
  exerciseDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exerciseDuration: {
    fontSize: 14,
    color: '#64748B',
  },
  levelBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#F0F9FF',
  },
  levelText: {
    fontSize: 12,
    color: '#0EA5E9',
    fontWeight: '500',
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
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  filterTitle: {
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
});
