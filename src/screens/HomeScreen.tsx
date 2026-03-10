import React from 'react';
import {
  FlatList,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import DuaCard from '../components/DuaCard';
import { useDuas, useFavorites } from '../data/useDuas';

const NUM_COLUMNS = 2;

export default function HomeScreen() {
  const router = useRouter();
  const duas = useDuas();
  const { isFavorite } = useFavorites();

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="#0d2b3e" />

      <FlatList
        data={duas}
        keyExtractor={item => String(item.id)}
        numColumns={NUM_COLUMNS}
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
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f7f0',
  },
  grid: {
    padding: 6,
  },
  row: {
    justifyContent: 'space-between',
  },
});
