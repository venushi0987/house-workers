import React, { useState, useEffect } from 'react';
import {
  StyleSheet, Text, View, TextInput, TouchableOpacity,
  Image, ScrollView, SafeAreaView, ActivityIndicator, Alert, Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import api from '../src/services/api';

export default function WorkerDetailsAddScreen() {
  const router = useRouter();

  const [firstName,   setFirstName]   = useState('');
  const [lastName,    setLastName]    = useState('');
  const [location,    setLocation]    = useState('');
  const [phone,       setPhone]       = useState('');
  const [experiences, setExperiences] = useState('');
  const [category,    setCategory]    = useState('baby_sitter');

  const [profileImage,      setProfileImage]      = useState<string | null>(null);
  const [verifyImages,      setVerifyImages]      = useState<string[]>([]);
  const [existingImgUrl,    setExistingImgUrl]    = useState<string | null>(null);
  const [existingVerifyCount, setExistingVerifyCount] = useState(0);

  const [loading,     setLoading]     = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);

  const backendUrl = Platform.OS === 'web' ? 'http://localhost:5000/' : 'http://192.168.1.2:5000/';

  /* Pre-fill form with current profile data */
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await api.get('/worker/worker-profile');
        const w = res.data;
        setFirstName(w.firstName   ?? '');
        setLastName(w.lastName     ?? '');
        setLocation(w.location     ?? '');
        setPhone(w.phone           ?? '');
        setExperiences(w.experiences ?? '');
        setCategory(w.category     ?? 'baby_sitter');
        if (w.profileImage) setExistingImgUrl(`${backendUrl}${w.profileImage}`);
        if (w.verificationImages?.length) setExistingVerifyCount(w.verificationImages.length);
      } catch (_) {
        /* If profile fetch fails, user starts with blank form */
      } finally {
        setInitialLoad(false);
      }
    };
    loadProfile();
  }, []);

  /* ── Image pickers ── */
  const pickProfileImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { Alert.alert('Permission required', 'Gallery permission is needed.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [1, 1], quality: 0.75,
    });
    if (!result.canceled) setProfileImage(result.assets[0].uri);
  };

  const pickVerifyImages = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { Alert.alert('Permission required', 'Gallery permission is needed.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true, selectionLimit: 5, quality: 0.75,
    });
    if (!result.canceled) setVerifyImages(result.assets.map(a => a.uri));
  };

  /* ── Submit ── */
  const handleSubmit = async () => {
    if (!firstName || !lastName || !location || !phone) {
      Alert.alert('Required fields', 'First name, last name, location and phone are required.');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('firstName',   firstName);
      formData.append('lastName',    lastName);
      formData.append('location',    location);
      formData.append('phone',       phone);
      formData.append('experiences', experiences);
      formData.append('category',    category);

      if (profileImage) {
        const fname = profileImage.split('/').pop() ?? 'profile.jpg';
        const ext   = fname.split('.').pop() ?? 'jpg';
        formData.append('profileImage', { uri: profileImage, name: fname, type: `image/${ext}` } as any);
      }

      verifyImages.forEach((uri, i) => {
        const fname = uri.split('/').pop() ?? `doc_${i}.jpg`;
        const ext   = fname.split('.').pop() ?? 'jpg';
        formData.append('verificationImages', { uri, name: fname, type: `image/${ext}` } as any);
      });

      // Use the JWT-protected endpoint: POST /api/worker/worker-update
      await api.post('/worker/worker-update', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      Alert.alert('Success', 'Profile updated successfully!');
      router.replace('/worker-profile');

    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message ?? 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoad) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#B85C38" />
        <Text style={styles.loadingText}>Loading your profile…</Text>
      </View>
    );
  }

  const displayAvatar = profileImage ?? existingImgUrl;

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
        </View>

        {/* Avatar */}
        <View style={styles.avatarSection}>
          <TouchableOpacity onPress={pickProfileImage} style={styles.avatarRing}>
            {displayAvatar
              ? <Image source={{ uri: displayAvatar }} style={styles.avatar} />
              : <View style={styles.avatarFallback}><Text style={styles.avatarIcon}>👤</Text></View>
            }
          </TouchableOpacity>
          <TouchableOpacity onPress={pickProfileImage} style={styles.changePhotoBtn}>
            <Text style={styles.changePhotoText}>
              {displayAvatar ? '📷  Change Photo' : '📷  Add Profile Photo'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Form */}
        <View style={styles.form}>

          {/* Name row */}
          <View style={styles.row}>
            <View style={styles.halfField}>
              <Text style={styles.label}>First Name *</Text>
              <TextInput style={styles.input} value={firstName} onChangeText={setFirstName} placeholder="First name" placeholderTextColor="#B0B0B0" />
            </View>
            <View style={styles.halfField}>
              <Text style={styles.label}>Last Name *</Text>
              <TextInput style={styles.input} value={lastName} onChangeText={setLastName} placeholder="Last name" placeholderTextColor="#B0B0B0" />
            </View>
          </View>

          {/* Category */}
          <Text style={styles.label}>Category *</Text>
          <View style={styles.catRow}>
            {[
              { key: 'baby_sitter',     label: '👶 Baby Sitter' },
              { key: 'domestic_helper', label: '🧹 Domestic' },
              { key: 'other',           label: '🤝 Other Care' },
            ].map(c => (
              <TouchableOpacity
                key={c.key}
                style={[styles.catBtn, category === c.key && styles.catBtnActive]}
                onPress={() => setCategory(c.key)}
              >
                <Text style={[styles.catText, category === c.key && styles.catTextActive]}>{c.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Location */}
          <Text style={styles.label}>Location *</Text>
          <TextInput
            style={styles.input} value={location} onChangeText={setLocation}
            placeholder="City / Area (e.g. Colombo, Kandy)" placeholderTextColor="#B0B0B0"
          />

          {/* Phone */}
          <Text style={styles.label}>Contact Number *</Text>
          <TextInput
            style={styles.input} value={phone} onChangeText={setPhone}
            keyboardType="phone-pad" placeholder="Phone number" placeholderTextColor="#B0B0B0"
          />

          {/* Experiences */}
          <Text style={styles.label}>Experience & Qualifications</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            multiline numberOfLines={5}
            value={experiences} onChangeText={setExperiences}
            placeholder="Describe your skills, experience, and any certifications…"
            placeholderTextColor="#B0B0B0"
            textAlignVertical="top"
          />

          {/* Verification Docs */}
          <Text style={styles.label}>
            Verification Documents
            {existingVerifyCount > 0 ? ` (${existingVerifyCount} already uploaded)` : ''}
          </Text>
          <TouchableOpacity style={styles.uploadBox} onPress={pickVerifyImages}>
            <Text style={styles.uploadIcon}>📄</Text>
            <Text style={styles.uploadBoxText}>
              {verifyImages.length > 0
                ? `${verifyImages.length} new file(s) selected — tap to change`
                : 'Tap to upload ID / police report / certificates'}
            </Text>
            <Text style={styles.uploadHint}>Max 5 images (PNG / JPG)</Text>
          </TouchableOpacity>

          {/* Submit */}
          <TouchableOpacity
            style={[styles.submitBtn, loading && { opacity: 0.7 }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#FFF" />
              : <Text style={styles.submitBtnText}>Save Changes</Text>
            }
          </TouchableOpacity>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: '#F5F5F5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F5F5' },
  loadingText: { marginTop: 12, color: '#666', fontSize: 14 },
  scroll: { padding: 20, alignItems: 'center', paddingBottom: 40 },

  header:      { width: '100%', maxWidth: 440, flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  backBtn:     { paddingVertical: 6, paddingRight: 14 },
  backText:    { color: '#B85C38', fontSize: 15, fontWeight: '600' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A1A1A' },

  avatarSection:  { alignItems: 'center', marginBottom: 22 },
  avatarRing:     { width: 110, height: 110, borderRadius: 55, borderWidth: 3, borderColor: '#B85C38', overflow: 'hidden' },
  avatar:         { width: '100%', height: '100%' },
  avatarFallback: { width: '100%', height: '100%', backgroundColor: '#EEE', justifyContent: 'center', alignItems: 'center' },
  avatarIcon:     { fontSize: 36 },
  changePhotoBtn: { marginTop: 10, paddingHorizontal: 16, paddingVertical: 6, borderWidth: 1.5, borderColor: '#B85C38', borderRadius: 20 },
  changePhotoText: { color: '#B85C38', fontSize: 13, fontWeight: '600' },

  form:       { width: '100%', maxWidth: 440 },
  row:        { flexDirection: 'row', justifyContent: 'space-between' },
  halfField:  { flex: 0.48 },

  label: { fontSize: 13, fontWeight: '600', color: '#444', marginTop: 14, marginBottom: 6 },
  input: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: '#222' },
  textarea: { height: 110, textAlignVertical: 'top' },

  catRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  catBtn: { flex: 0.31, paddingVertical: 10, borderWidth: 1.5, borderColor: '#B85C38', borderRadius: 8, alignItems: 'center' },
  catBtnActive: { backgroundColor: '#B85C38' },
  catText:      { color: '#B85C38', fontWeight: '700', fontSize: 12, textAlign: 'center' },
  catTextActive: { color: '#FFF' },

  uploadBox:     { backgroundColor: '#FFF', borderStyle: 'dashed', borderWidth: 2, borderColor: '#B85C38', borderRadius: 12, paddingVertical: 20, alignItems: 'center', marginTop: 4 },
  uploadIcon:    { fontSize: 28, marginBottom: 6 },
  uploadBoxText: { color: '#B85C38', fontWeight: '600', fontSize: 13, textAlign: 'center' },
  uploadHint:    { color: '#999', fontSize: 11, marginTop: 4 },

  submitBtn:     { backgroundColor: '#B85C38', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 28, marginBottom: 10 },
  submitBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
});