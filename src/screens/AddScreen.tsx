import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  StatusBar,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useAddCustomDua, CATEGORIES } from '../data/useDuas';

export default function AddScreen() {
  const router = useRouter();
  const addCustomDua = useAddCustomDua();

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [arabicName, setArabicName] = useState('');
  const [category, setCategory] = useState('generel');
  const [tags, setTags] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  async function pickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Tilladelse påkrævet', 'Giv tilladelse til billedbiblioteket for at vælge billeder.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });
    if (!result.canceled && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
    }
  }

  async function save() {
    if (!title.trim()) {
      Alert.alert('Titel mangler', 'Indtast venligst en titel for din dua.');
      return;
    }
    if (!imageUri) {
      Alert.alert('Billede mangler', 'Vælg venligst et billede til din dua.');
      return;
    }
    setSaving(true);
    const parsedTags = tags
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    await addCustomDua({
      title: title.trim(),
      arabic_name: arabicName.trim() || null,
      category,
      tags: parsedTags,
      description: description.trim(),
      path: imageUri,
    });
    setSaving(false);
    router.back();
  }

  const editableCategories = CATEGORIES.filter(c => c.key !== 'alle');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d2b3e" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Tilbage</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tilføj dua</Text>
        <View style={{ width: 70 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Image picker */}
        <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.previewImage} resizeMode="contain" />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.imagePlaceholderIcon}>🖼️</Text>
              <Text style={styles.imagePlaceholderText}>Tryk for at vælge billede</Text>
            </View>
          )}
        </TouchableOpacity>
        {imageUri && (
          <TouchableOpacity onPress={pickImage} style={styles.changeImageBtn}>
            <Text style={styles.changeImageText}>Skift billede</Text>
          </TouchableOpacity>
        )}

        {/* Title */}
        <Text style={styles.label}>Titel *</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="F.eks. Dua ved måltid"
          placeholderTextColor="rgba(255,255,255,0.3)"
          maxLength={80}
        />

        {/* Arabic name */}
        <Text style={styles.label}>Arabisk navn (valgfrit)</Text>
        <TextInput
          style={[styles.input, styles.arabicInput]}
          value={arabicName}
          onChangeText={setArabicName}
          placeholder="بِسْمِ اللَّهِ"
          placeholderTextColor="rgba(255,255,255,0.3)"
          textAlign="right"
        />

        {/* Category */}
        <Text style={styles.label}>Kategori</Text>
        <View style={styles.categoryGrid}>
          {editableCategories.map(c => (
            <TouchableOpacity
              key={c.key}
              style={[styles.categoryPill, category === c.key && styles.categoryPillActive]}
              onPress={() => setCategory(c.key)}
            >
              <Text style={[styles.categoryPillText, category === c.key && styles.categoryPillTextActive]}>
                {c.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tags */}
        <Text style={styles.label}>Tags (komma-separeret, valgfrit)</Text>
        <TextInput
          style={styles.input}
          value={tags}
          onChangeText={setTags}
          placeholder="F.eks. bøn, morgen, sunnah"
          placeholderTextColor="rgba(255,255,255,0.3)"
        />

        {/* Description */}
        <Text style={styles.label}>Beskrivelse (valgfrit)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="Tilføj kontekst eller noter..."
          placeholderTextColor="rgba(255,255,255,0.3)"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        {/* Save button */}
        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={save}
          disabled={saving}
        >
          <Text style={styles.saveBtnText}>{saving ? 'Gemmer...' : 'Gem dua'}</Text>
        </TouchableOpacity>
      </ScrollView>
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
    width: 70,
  },
  backText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '500',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  imagePicker: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    borderStyle: 'dashed',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  imagePlaceholderIcon: {
    fontSize: 40,
  },
  imagePlaceholderText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
  },
  changeImageBtn: {
    alignSelf: 'flex-end',
    marginBottom: 16,
  },
  changeImageText: {
    color: '#27ae60',
    fontSize: 13,
    fontWeight: '600',
  },
  label: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 10,
    padding: 12,
    color: '#fff',
    fontSize: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  arabicInput: {
    fontFamily: 'System',
    fontSize: 18,
  },
  textArea: {
    minHeight: 90,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  categoryPillActive: {
    backgroundColor: '#27ae60',
    borderColor: '#27ae60',
  },
  categoryPillText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    fontWeight: '500',
  },
  categoryPillTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  saveBtn: {
    backgroundColor: '#27ae60',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 28,
  },
  saveBtnDisabled: {
    opacity: 0.5,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
