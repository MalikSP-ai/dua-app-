import React from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import DuaCard from '../components/DuaCard';
import { useFavorites } from '../data/useDuas';

export default function FavoritesScreen() {
  const router = useRouter();
  const { favoriteDuas } = useFavorites();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a5276" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Favoritter</Text>
        <Text style={styles.headerSubtitle}>
          {favoriteDuas.length === 0
            ? 'Ingen gemte favoritter'
            : `${favoriteDuas.length} gemte bønner`}
        </Text>
      </View>

      {favoriteDuas.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>☆</Text>
          <Text style={styles.emptyText}>Ingen favoritter endnu</Text>
          <Text style={styles.emptyHint}>
            Tryk på ★ på en dua for at gemme den her
          </Text>
        </View>
      ) : (
        <FlatList
          data={favoriteDuas}
          keyExtractor={item => String(item.id)}
          numColumns={2}
          renderItem={({ item }) => (
            <DuaCard
              dua={item}
              isFavorite
              onPress={() => router.push(`/detail/${item.id}`)}
            />
          )}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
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
    paddingVertical: 14,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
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
    gap: 10,
    padding: 32,
  },
  emptyIcon: {
    fontSize: 56,
    color: '#f39c12',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  emptyHint: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 20,
  },
});
