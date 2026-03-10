import React, { useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  FlatList,
  ViewToken,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useDuas, useFavorites, useRemoveCustomDua } from '../data/useDuas';
import imageMap from '../data/imageMap';
import ZoomableImage, { ZoomableImageRef } from '../components/ZoomableImage';

const { width } = Dimensions.get('window');

export default function DetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const duas = useDuas();
  const { isFavorite, toggleFavorite } = useFavorites();
  const removeCustomDua = useRemoveCustomDua();

  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    const idx = duas.findIndex(d => d.id === Number(id));
    if (idx < 0 || !flatListRef.current) return;
    // Lille timeout så FlatList når at mounte før vi scroller
    const t = setTimeout(() => {
      flatListRef.current?.scrollToIndex({ index: idx, animated: false });
    }, 0);
    return () => clearTimeout(t);
  }, [id]);

  const initialIndex = duas.findIndex(d => d.id === Number(id));

  // Map of itemId -> ZoomableImageRef so we can reset when swiping away
  const zoomRefs = useRef<Record<number, ZoomableImageRef | null>>({});

  const onViewableItemsChanged = useCallback(
    ({ changed }: { changed: ViewToken[] }) => {
      changed.forEach(token => {
        if (!token.isViewable && token.item) {
          zoomRefs.current[token.item.id]?.reset();
        }
      });
    },
    []
  );

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 });

  const renderItem = useCallback(
    ({ item }: { item: (typeof duas)[0] }) => {
      const favorite = isFavorite(item.id);
      const source = imageMap[item.filename] ?? { uri: item.path };

      return (
        <View style={styles.page}>
          <ZoomableImage
            ref={ref => { zoomRefs.current[item.id] = ref; }}
            source={source}
            width={width}
          />
          <View style={styles.infoBar}>
            <View style={styles.infoText}>
              <Text style={styles.duaTitle}>{item.title}</Text>
              {item.arabic_name && (
                <Text style={styles.arabicName}>{item.arabic_name}</Text>
              )}
              {item.description && (
                <Text style={styles.description}>{item.description}</Text>
              )}
              <View style={styles.tags}>
                <Text style={styles.categoryTag}>{item.category}</Text>
                {item.tags.slice(0, 3).map(tag => (
                  <Text key={tag} style={styles.tag}>{tag}</Text>
                ))}
              </View>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity
                onPress={() => toggleFavorite(item.id)}
                style={styles.favoriteBtn}
              >
                <Text style={[styles.favoriteStar, favorite && styles.favoriteStarActive]}>
                  {favorite ? '★' : '☆'}
                </Text>
              </TouchableOpacity>
              {item.isCustom && (
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() =>
                    Alert.alert('Slet dua', `Vil du slette "${item.title}"?`, [
                      { text: 'Annuller', style: 'cancel' },
                      {
                        text: 'Slet',
                        style: 'destructive',
                        onPress: async () => {
                          await removeCustomDua(item.id);
                          router.back();
                        },
                      },
                    ])
                  }
                >
                  <Text style={styles.deleteText}>🗑️</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      );
    },
    [isFavorite, toggleFavorite]
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d2b3e" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Tilbage</Text>
        </TouchableOpacity>
        <Text style={styles.headerHint}>Swipe for næste/forrige</Text>
      </View>

      {/* Swipeable image list */}
      <FlatList
        ref={flatListRef}
        data={duas}
        keyExtractor={item => String(item.id)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={initialIndex >= 0 ? initialIndex : 0}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        renderItem={renderItem}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig.current}
        onScrollToIndexFailed={info => {
          flatListRef.current?.scrollToOffset({
            offset: width * info.index,
            animated: false,
          });
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d2b3e',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backBtn: {
    padding: 4,
  },
  backText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '500',
  },
  headerHint: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 12,
  },
  page: {
    width,
    flex: 1,
  },
  infoBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#0d2b3e',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  infoText: {
    flex: 1,
  },
  duaTitle: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  arabicName: {
    color: '#7fc38b',
    fontSize: 15,
    fontFamily: 'System',
    marginBottom: 4,
    textAlign: 'right',
  },
  description: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13,
    marginBottom: 8,
    lineHeight: 18,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  categoryTag: {
    backgroundColor: '#27ae60',
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    textTransform: 'capitalize',
  },
  tag: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  actions: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    marginLeft: 12,
  },
  favoriteBtn: {
    padding: 4,
  },
  deleteBtn: {
    padding: 4,
  },
  deleteText: {
    fontSize: 22,
  },
  favoriteStar: {
    fontSize: 32,
    color: 'rgba(255,255,255,0.3)',
  },
  favoriteStarActive: {
    color: '#f39c12',
  },
});
