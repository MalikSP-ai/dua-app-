import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Dua } from '../data/useDuas';
import imageMap from '../data/imageMap';

interface DuaCardProps {
  dua: Dua;
  onPress: () => void;
  isFavorite?: boolean;
}

export default function DuaCard({ dua, onPress, isFavorite }: DuaCardProps) {
  const imageSource = imageMap[dua.filename] ?? { uri: dua.path };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <Image
        source={imageSource}
        style={styles.image}
        contentFit="cover"
        transition={200}
      />
      <View style={styles.overlay}>
        {isFavorite && <Text style={styles.star}>★</Text>}
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title} numberOfLines={2}>
          {dua.title}
        </Text>
        <Text style={styles.category}>{dua.category}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 6,
    borderRadius: 10,
    backgroundColor: '#fff',
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },
  image: {
    width: '100%',
    aspectRatio: 3 / 4,
    backgroundColor: '#e8f0e8',
  },
  overlay: {
    position: 'absolute',
    top: 6,
    right: 6,
  },
  star: {
    fontSize: 18,
    color: '#f39c12',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  textContainer: {
    padding: 8,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1a3a1a',
    marginBottom: 2,
  },
  category: {
    fontSize: 11,
    color: '#27ae60',
    textTransform: 'capitalize',
  },
});
