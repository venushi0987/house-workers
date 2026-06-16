import React, { useEffect, useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, ScrollView,
  Image, ActivityIndicator, Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import api from '../src/services/api';

interface WorkerData {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  category: string;
  experiences: string;
  profileImage?: string;
  verificationImages?: string[];
  isVerified: 'unverified' | 'pending' | 'approved';
}

const CATEGORY_LABELS: Record<string, string> = {
  baby_sitter: 'Baby Sitter',
  domestic_helper: 'Domestic Helper',
  other: 'Care Worker',
};

const VERIFY_CONFIG = {
  approved:   { label: '✅ Verified',     bg: '#E8F5E9', text: '#2E7D32' },
  pending:    { label: '⏳ Pending Review', bg: '#FFF9C4', text: '#F57F17' },
  unverified: { label: '⚠️ Not Verified',  bg: '#FFEBEE', text: '#C62828' },
};

export default function WorkerProfileScreen() {
  const router = useRouter();
  const [worker, setWorker] = useState<WorkerData | null>(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    setLoading(true);
    setError('');
    try {
      // Use the JWT-protected GET endpoint — token is injected by the api interceptor
      const res = await api.get('/worker/worker-profile');
      setWorker(res.data);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Could not load profile. Please log in again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') localStorage.clear();
    router.replace('/login');
  };

  /* ── Loading ── */
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#B85C38" />
        <Text style={styles.loadingText}>Loading profile…</Text>
      </View>
    );
  }

  /* ── Error / no worker ── */
  if (error || !worker) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error || 'Profile data could not be loaded.'}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={fetchProfile}>
          <Text style={styles.retryBtnText}>Retry</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.retryBtn, { backgroundColor: 'transparent', borderColor: '#B85C38', borderWidth: 1.5, marginTop: 10 }]} onPress={handleLogout}>
          <Text style={[styles.retryBtnText, { color: '#B85C38' }]}>Back to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const backendUrl = Platform.OS === 'web' ? 'http://localhost:5000/' : 'http://192.168.1.2:5000/';
  const imgSrc = worker.profileImage ? { uri: `${backendUrl}${worker.profileImage}` } : null;
  const verifyConf = VERIFY_CONFIG[worker.isVerified] ?? VERIFY_CONFIG.unverified;
  const categoryLabel = CATEGORY_LABELS[worker.category] ?? 'Care Worker';

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

      {/* ── Hero Card ── */}
      <View style={styles.heroCard}>
        <View style={styles.avatarRing}>
          {imgSrc
            ? <Image source={imgSrc} style={styles.avatar} />
            : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitial}>{worker.firstName?.[0]?.toUpperCase() ?? 'W'}</Text>
              </View>
            )
          }
        </View>

        <Text style={styles.name}>{worker.firstName} {worker.lastName}</Text>
        <Text style={styles.categoryTag}>{categoryLabel}</Text>

        {/* Verification Badge */}
        <View style={[styles.verifyBadge, { backgroundColor: verifyConf.bg }]}>
          <Text style={[styles.verifyText, { color: verifyConf.text }]}>{verifyConf.label}</Text>
        </View>

        {worker.isVerified === 'unverified' && (
          <Text style={styles.verifyHint}>
            Upload your ID / certificates to get verified by admin.
          </Text>
        )}
      </View>

      {/* ── Contact & Location ── */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Contact & Location</Text>
        <InfoRow icon="✉️" label="Email"    value={worker.email} />
        <InfoRow icon="📞" label="Phone"    value={worker.phone} />
        <InfoRow icon="📍" label="Location" value={worker.location} />
      </View>

      {/* ── Experience ── */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Experience & Qualifications</Text>
        <Text style={styles.bodyText}>
          {worker.experiences || 'No experience details provided yet.'}
        </Text>
      </View>

      {/* ── Verification Docs ── */}
      {worker.verificationImages && worker.verificationImages.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Verification Documents</Text>
          <Text style={styles.bodyText}>{worker.verificationImages.length} document(s) uploaded.</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
            {worker.verificationImages.map((imgPath, i) => (
              <Image
                key={i}
                source={{ uri: `${backendUrl}${imgPath}` }}
                style={styles.docThumb}
              />
            ))}
          </ScrollView>
        </View>
      )}

      {/* ── Actions ── */}
      <TouchableOpacity style={styles.primaryBtn} onPress={() => router.push('/worker-details-add')}>
        <Text style={styles.primaryBtnText}>✏️  Edit Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryBtn} onPress={() => router.push('/posts-list')}>
        <Text style={styles.secondaryBtnText}>💼  View Job Opportunities</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutBtnText}>Logout</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

/* ── Helper component ── */
function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoIcon}>{icon}</Text>
      <Text style={styles.infoLabel}>{label}: </Text>
      <Text style={styles.infoValue}>{value || '—'}</Text>
    </View>
  );
}

/* ── Styles ── */
const styles = StyleSheet.create({
  container:   { flexGrow: 1, padding: 20, backgroundColor: '#F5F5F5', alignItems: 'center' },
  center:      { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F5F5', padding: 30 },
  loadingText: { marginTop: 12, color: '#666', fontSize: 14 },
  errorText:   { color: '#666', fontSize: 15, textAlign: 'center', marginBottom: 20 },

  /* Hero */
  heroCard:     { alignItems: 'center', marginBottom: 18, marginTop: 16, width: '100%', maxWidth: 420 },
  avatarRing:   { width: 110, height: 110, borderRadius: 55, borderWidth: 3, borderColor: '#B85C38', overflow: 'hidden', marginBottom: 14 },
  avatar:       { width: '100%', height: '100%' },
  avatarFallback: { width: '100%', height: '100%', backgroundColor: '#B85C38', justifyContent: 'center', alignItems: 'center' },
  avatarInitial:  { color: '#FFF', fontSize: 38, fontWeight: 'bold' },
  name:         { fontSize: 24, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 4 },
  categoryTag:  { fontSize: 14, color: '#B85C38', fontWeight: '600', marginBottom: 10 },
  verifyBadge:  { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20, marginBottom: 6 },
  verifyText:   { fontSize: 13, fontWeight: '700' },
  verifyHint:   { fontSize: 12, color: '#888', textAlign: 'center', marginTop: 4, maxWidth: 280 },

  /* Cards */
  card:      { width: '100%', maxWidth: 420, backgroundColor: '#FFF', borderRadius: 14, padding: 18, marginBottom: 14, borderWidth: 1, borderColor: '#E8E8E8' },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#B85C38', marginBottom: 12 },
  bodyText:  { fontSize: 14, color: '#555', lineHeight: 22 },

  infoRow:   { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  infoIcon:  { fontSize: 15, marginRight: 6 },
  infoLabel: { fontSize: 14, fontWeight: '600', color: '#333' },
  infoValue: { fontSize: 14, color: '#555', flex: 1 },

  /* Docs */
  docThumb: { width: 70, height: 70, borderRadius: 8, marginRight: 10, backgroundColor: '#EEE' },

  /* Buttons */
  primaryBtn:     { width: '100%', maxWidth: 420, height: 50, backgroundColor: '#B85C38', borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  primaryBtnText: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },
  secondaryBtn:   { width: '100%', maxWidth: 420, height: 50, backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1.5, borderColor: '#B85C38', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  secondaryBtnText: { color: '#B85C38', fontSize: 15, fontWeight: 'bold' },
  logoutBtn:      { width: '100%', maxWidth: 420, height: 46, borderRadius: 12, borderWidth: 1, borderColor: '#CCC', justifyContent: 'center', alignItems: 'center', marginBottom: 30 },
  logoutBtnText:  { color: '#888', fontSize: 14, fontWeight: '600' },

  retryBtn:       { backgroundColor: '#B85C38', paddingHorizontal: 28, paddingVertical: 11, borderRadius: 10 },
  retryBtnText:   { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
});