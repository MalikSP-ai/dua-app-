import React, { useState } from 'react';
import {
  View,
  TextInput,
  FlatList,
  StyleSheet,
  Text,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import DuaCard from '../components/DuaCard';
import { useSearch, useFavorites } from '../data/useDuas';

export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const results = useSearch(query);
  const { isFavorite } = useFavorites();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a5276" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Søg</Text>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.input}
            value={query}
            onChangeText={setQuery}
            placeholder="Søg i titel, kategori, tags..."
            placeholderTextColor="rgba(255,255,255,0.5)"
            returnKeyType="search"
            autoCorrect={false}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} style={styles.clearBtn}>
              <Text style={styles.clearText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.resultsHeader}>
        <Text style={styles.resultsCount}>
          {query.trim()
            ? `${results.length} resultater for "${query}"`
            : `Alle duas (${results.length})`}
        </Text>
      </View>

      {results.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🔍</Text>
          <Text style={styles.emptyText}>Ingen duas fundet</Text>
          <Text style={styles.emptyHint}>Prøv et andet søgeord</Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={item => String(item.id)}
          numColumns={2}
          renderItem={({ item }) => (
            <DuaCard
              dua={item}
              isFavorite={isFavorite(item.id)}
              onPress={() => router.push(`/detail/${item.id}`)}
            />
          )}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f7f0',
  },
  header: {
    backgroundColor: '#1a5276',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 14,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 10,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    height: 44,
    color: '#fff',
    fontSize: 16,
  },
  clearBtn: {
    padding: 8,
  },
  clearText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
  },
  resultsHeader: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ddd',
  },
  resultsCount: {
    color: '#555',
    fontSize: 13,
  },
  grid: {
    padding: 6,
  },
  row: {
    justifyContent: 'space-between',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 18,
    color: '#333',
    fontWeight: '600',
  },
  emptyHint: {
    fontSize: 14,
    color: '#888',
  },
});
