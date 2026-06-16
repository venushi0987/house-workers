import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import api from '../src/services/api';

type Step = 'email' | 'newPassword' | 'done';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [step, setStep]               = useState<Step>('email');
  const [email, setEmail]             = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPw, setConfirmPw]     = useState('');
  const [loading, setLoading]         = useState(false);
  const [showPw, setShowPw]           = useState(false);

  /* Step 1 — verify email exists */
  const handleEmailSubmit = async () => {
    if (!email.trim()) {
      Alert.alert('Required', 'Please enter your email address.');
      return;
    }
    setLoading(true);
    try {
      // Just check the account exists via the profile endpoint
      await api.post('/auth/worker-profile', { email: email.trim().toLowerCase() });
      setStep('newPassword');
    } catch (err: any) {
      Alert.alert(
        'Account Not Found',
        err.response?.data?.message ?? 'No account registered with that email address.',
      );
    } finally {
      setLoading(false);
    }
  };

  /* Step 2 — set new password */
  const handleReset = async () => {
    if (!newPassword || !confirmPw) {
      Alert.alert('Required', 'Please fill in both password fields.');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('Too Short', 'Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPw) {
      Alert.alert('Mismatch', 'Passwords do not match. Please try again.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', {
        email: email.trim().toLowerCase(),
        newPassword,
      });
      Alert.alert('Success', res.data.message ?? 'Password reset! You can now log in.');
      setStep('done');
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message ?? 'Reset failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.root}
    >
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>

          {/* Top banner image */}
          <View style={styles.imageWrapper}>
            <Image
              source={require('../assets/login.png')}
              style={styles.topImage}
              resizeMode="cover"
            />
          </View>

          {/* Header */}
          <View style={styles.headerBox}>
            <Text style={styles.appName}>සුවCare</Text>
            <Text style={styles.title}>reset password</Text>
            <Text style={styles.subtitle}>
              {step === 'email'
                ? 'Enter your registered email address to continue.'
                : step === 'newPassword'
                ? 'Choose a new password for your account.'
                : 'Your password has been reset successfully!'}
            </Text>
          </View>

          {/* Step indicator dots */}
          <View style={styles.stepsRow}>
            {(['email', 'newPassword', 'done'] as Step[]).map((s, i) => (
              <View key={s} style={styles.stepDotWrap}>
                <View style={[styles.dot, step === s && styles.dotActive,
                  (step === 'newPassword' && i === 0) || step === 'done' ? styles.dotComplete : null
                ]} />
                {i < 2 && <View style={[styles.dotLine,
                  (step === 'newPassword' && i === 0) || step === 'done' ? styles.dotLineActive : null
                ]} />}
              </View>
            ))}
          </View>

          <View style={styles.form}>

            {/* ── Step 1: Email ── */}
            {step === 'email' && (
              <>
                <Text style={styles.label}>Email Address</Text>
                <View style={styles.inputWrap}>
                  <TextInput
                    style={styles.input}
                    placeholder="your@email.com"
                    placeholderTextColor="#A0A0A0"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                  />
                </View>

                <TouchableOpacity
                  style={[styles.primaryBtn, loading && styles.btnDisabled]}
                  onPress={handleEmailSubmit}
                  disabled={loading}
                >
                  {loading
                    ? <ActivityIndicator color="#FFF" />
                    : <Text style={styles.primaryBtnText}>Verify Account →</Text>
                  }
                </TouchableOpacity>
              </>
            )}

            {/* ── Step 2: New Password ── */}
            {step === 'newPassword' && (
              <>
                <View style={styles.emailChip}>
                  <Text style={styles.emailChipText}>✉️  {email}</Text>
                </View>

                <Text style={styles.label}>New Password</Text>
                <View style={styles.inputWrap}>
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Min. 6 characters"
                    placeholderTextColor="#A0A0A0"
                    secureTextEntry={!showPw}
                    value={newPassword}
                    onChangeText={setNewPassword}
                  />
                  <TouchableOpacity onPress={() => setShowPw(p => !p)} style={styles.eyeBtn}>
                    <Text style={styles.eyeIcon}>{showPw ? '🙈' : '👁️'}</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.label}>Confirm Password</Text>
                <View style={styles.inputWrap}>
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Re-enter new password"
                    placeholderTextColor="#A0A0A0"
                    secureTextEntry={!showPw}
                    value={confirmPw}
                    onChangeText={setConfirmPw}
                  />
                </View>

                {/* Strength hint */}
                {newPassword.length > 0 && (
                  <Text style={[styles.strengthHint,
                    newPassword.length < 6  ? styles.strengthWeak :
                    newPassword.length < 10 ? styles.strengthMed  : styles.strengthStrong
                  ]}>
                    {newPassword.length < 6  ? '⚠️  Too short' :
                     newPassword.length < 10 ? '🔒  Acceptable strength' : '✅  Strong password'}
                  </Text>
                )}

                <TouchableOpacity
                  style={[styles.primaryBtn, loading && styles.btnDisabled]}
                  onPress={handleReset}
                  disabled={loading}
                >
                  {loading
                    ? <ActivityIndicator color="#FFF" />
                    : <Text style={styles.primaryBtnText}>Reset Password</Text>
                  }
                </TouchableOpacity>

                <TouchableOpacity style={styles.backLink} onPress={() => setStep('email')}>
                  <Text style={styles.backLinkText}>← Change email</Text>
                </TouchableOpacity>
              </>
            )}

            {/* ── Step 3: Done ── */}
            {step === 'done' && (
              <View style={styles.doneBox}>
                <Text style={styles.doneIcon}>🎉</Text>
                <Text style={styles.doneTitle}>All done!</Text>
                <Text style={styles.doneText}>
                  Your password has been updated. You can now log in with your new password.
                </Text>
                <TouchableOpacity
                  style={[styles.primaryBtn, { marginTop: 24 }]}
                  onPress={() => router.replace('/login')}
                >
                  <Text style={styles.primaryBtnText}>Go to Login</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Footer */}
            {step !== 'done' && (
              <View style={styles.footer}>
                <Text style={styles.footerText}>Remember your password? </Text>
                <TouchableOpacity onPress={() => router.push('/login')}>
                  <Text style={styles.footerLink}>Login</Text>
                </TouchableOpacity>
              </View>
            )}

          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root:  { flex: 1, backgroundColor: '#FAFAFA' },
  scroll: { flexGrow: 1, alignItems: 'center' },
  card:  { width: '100%', maxWidth: 420, backgroundColor: '#FAFAFA', paddingBottom: 40 },

  imageWrapper: { width: '100%', height: 220, borderBottomLeftRadius: 110, overflow: 'hidden', backgroundColor: '#EFEFEF' },
  topImage:     { width: '100%', height: '100%' },

  headerBox: { alignItems: 'center', marginTop: 22, marginBottom: 10, paddingHorizontal: 20 },
  appName:   { fontSize: 36, fontWeight: 'bold', color: '#B85C38', marginBottom: 4 },
  title:     { fontSize: 22, fontWeight: '600', color: '#333', textTransform: 'lowercase' },
  subtitle:  { fontSize: 13, color: '#777', marginTop: 6, textAlign: 'center', lineHeight: 18 },

  /* Step dots */
  stepsRow:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: 14 },
  stepDotWrap:    { flexDirection: 'row', alignItems: 'center' },
  dot:            { width: 12, height: 12, borderRadius: 6, backgroundColor: '#E0E0E0' },
  dotActive:      { backgroundColor: '#B85C38', transform: [{ scale: 1.25 }] },
  dotComplete:    { backgroundColor: '#4CAF50' },
  dotLine:        { width: 36, height: 3, backgroundColor: '#E0E0E0', marginHorizontal: 4 },
  dotLineActive:  { backgroundColor: '#4CAF50' },

  form: { paddingHorizontal: 24 },

  label:     { fontSize: 14, fontWeight: '600', color: '#333', marginTop: 14, marginBottom: 6 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 12, paddingHorizontal: 14, height: 50, marginBottom: 4 },
  input:     { flex: 1, fontSize: 15, color: '#333', height: '100%' },
  eyeBtn:    { paddingLeft: 8 },
  eyeIcon:   { fontSize: 18 },

  emailChip:     { backgroundColor: '#FBE9E7', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, alignSelf: 'flex-start', marginBottom: 12 },
  emailChipText: { color: '#B85C38', fontWeight: '600', fontSize: 13 },

  strengthHint:   { fontSize: 12, marginTop: 4, marginBottom: 4 },
  strengthWeak:   { color: '#D32F2F' },
  strengthMed:    { color: '#F57F17' },
  strengthStrong: { color: '#2E7D32' },

  primaryBtn:     { backgroundColor: '#B85C38', height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 20, shadowColor: '#B85C38', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 6, elevation: 3 },
  primaryBtnText: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },
  btnDisabled:    { opacity: 0.7 },

  backLink:     { alignItems: 'center', marginTop: 14 },
  backLinkText: { color: '#B85C38', fontSize: 13, fontWeight: '600' },

  doneBox:   { alignItems: 'center', paddingVertical: 20 },
  doneIcon:  { fontSize: 52, marginBottom: 12 },
  doneTitle: { fontSize: 22, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  doneText:  { fontSize: 14, color: '#666', textAlign: 'center', lineHeight: 20, maxWidth: 280 },

  footer:     { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { color: '#666', fontSize: 13 },
  footerLink: { color: '#B85C38', fontWeight: 'bold', fontSize: 13 },
});