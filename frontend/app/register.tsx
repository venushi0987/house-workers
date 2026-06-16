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
  Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import api from '../src/services/api';

export default function RegisterScreen() {
  const router = useRouter();
  
  // Registration Steps: 1 = Basic Info, 2 = Professional Details (Worker only), 3 = Uploads (Worker only)
  const [step, setStep] = useState(1);

  // Common Fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'customer' | 'worker'>('customer');

  // Worker-specific Fields
  const [category, setCategory] = useState('baby_sitter'); // baby_sitter, domestic_helper, other
  const [experiences, setExperiences] = useState('');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [verificationImages, setVerificationImages] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);

  // Image Picking
  const pickProfileImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission Denied', 'Permission to access gallery is required.');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const pickVerificationImages = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission Denied', 'Permission to access gallery is required.');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 5,
      quality: 0.7,
    });
    if (!result.canceled) {
      const uris = result.assets.map(asset => asset.uri);
      setVerificationImages(uris);
    }
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!firstName || !lastName || !email || !phone || !location || !password) {
        Alert.alert('Required Fields', 'Please fill in all fields before proceeding.');
        return;
      }
      if (password.length < 6) {
        Alert.alert('Password too short', 'Password must be at least 6 characters long.');
        return;
      }
      if (role === 'worker') {
        setStep(2);
      } else {
        handleRegister();
      }
    } else if (step === 2) {
      if (!experiences) {
        Alert.alert('Required Fields', 'Please tell us about your experience.');
        return;
      }
      setStep(3);
    }
  };

  const handleBackStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleRegister = async () => {
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('firstName', firstName);
      formData.append('lastName', lastName);
      formData.append('email', email);
      formData.append('phone', phone);
      formData.append('location', location);
      formData.append('password', password);
      formData.append('role', role);

      if (role === 'worker') {
        formData.append('category', category);
        formData.append('experiences', experiences);

        if (profileImage) {
          const filename = profileImage.split('/').pop() || 'profile.jpg';
          const match = /\.(\w+)$/.exec(filename);
          const type = match ? `image/${match[1]}` : `image/jpeg`;
          formData.append('profileImage', { uri: profileImage, name: filename, type } as any);
        }

        verificationImages.forEach((uri, index) => {
          const filename = uri.split('/').pop() || `doc_${index}.jpg`;
          const match = /\.(\w+)$/.exec(filename);
          const type = match ? `image/${match[1]}` : `image/jpeg`;
          formData.append('verificationImages', { uri, name: filename, type } as any);
        });
      }

      await api.post('/auth/register', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      Alert.alert('Success', 'Account created successfully! Please login.');
      router.replace('/login');

    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Registration failed. Please try again.';
      Alert.alert('Error', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.mainContainer}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.cardContainer}>
          
          <View style={styles.imageWrapper}>
            <Image 
              source={require('../assets/login.png')} 
              style={styles.topImage}
              resizeMode="cover"
            />
          </View>

          {/* Title Area */}
          <View style={styles.headerContainer}>
            <Text style={styles.appNameText}>සුවCare</Text>
            <Text style={styles.welcomeTitle}>
              {role === 'worker' ? `worker signup (step ${step}/3)` : 'create customer account'}
            </Text>
            <Text style={styles.welcomeSubtitle}>
              {role === 'worker' 
                ? 'Join our network of professional caregivers' 
                : 'Sign up to find qualified domestic helpers near you'}
            </Text>
          </View>

          {/* Step Indicator for Worker */}
          {role === 'worker' && (
            <View style={styles.stepIndicatorContainer}>
              <View style={[styles.stepDot, step >= 1 && styles.stepDotActive]} />
              <View style={[styles.stepLine, step >= 2 && styles.stepLineActive]} />
              <View style={[styles.stepDot, step >= 2 && styles.stepDotActive]} />
              <View style={[styles.stepLine, step >= 3 && styles.stepLineActive]} />
              <View style={[styles.stepDot, step >= 3 && styles.stepDotActive]} />
            </View>
          )}

          {/* Form Content */}
          <View style={styles.formContainer}>
            {step === 1 && (
              <>
                {/* First Name & Last Name */}
                <View style={styles.row}>
                  <View style={{ flex: 0.48 }}>
                    <Text style={styles.inputLabel}>First Name</Text>
                    <View style={styles.inputContainer}>
                      <TextInput
                        style={styles.input}
                        placeholder="First name"
                        placeholderTextColor="#A0A0A0"
                        value={firstName}
                        onChangeText={setFirstName}
                      />
                    </View>
                  </View>
                  <View style={{ flex: 0.48 }}>
                    <Text style={styles.inputLabel}>Last Name</Text>
                    <View style={styles.inputContainer}>
                      <TextInput
                        style={styles.input}
                        placeholder="Last name"
                        placeholderTextColor="#A0A0A0"
                        value={lastName}
                        onChangeText={setLastName}
                      />
                    </View>
                  </View>
                </View>

                {/* Email Address */}
                <Text style={styles.inputLabel}>Email Address</Text>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your email"
                    placeholderTextColor="#A0A0A0"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                  />
                </View>

                {/* Mobile Number */}
                <Text style={styles.inputLabel}>Mobile Number</Text>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your contact number"
                    placeholderTextColor="#A0A0A0"
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                  />
                </View>

                {/* Location */}
                <Text style={styles.inputLabel}>Location (City / Area)</Text>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., Colombo, Kandy"
                    placeholderTextColor="#A0A0A0"
                    value={location}
                    onChangeText={setLocation}
                  />
                </View>

                {/* Password */}
                <Text style={styles.inputLabel}>Password</Text>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder="Create a password"
                    placeholderTextColor="#A0A0A0"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                  />
                </View>

                {/* Role Selection */}
                <Text style={styles.inputLabel}>I want to:</Text>
                <View style={styles.roleContainer}>
                  <TouchableOpacity 
                    style={[
                      styles.roleButton, 
                      role === 'customer' && styles.roleButtonActive
                    ]}
                    onPress={() => setRole('customer')}
                  >
                    <Text style={[
                      styles.roleButtonText, 
                      role === 'customer' && styles.roleButtonTextActive
                    ]}>
                      Find a Caregiver
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={[
                      styles.roleButton, 
                      role === 'worker' && styles.roleButtonActive
                    ]}
                    onPress={() => setRole('worker')}
                  >
                    <Text style={[
                      styles.roleButtonText, 
                      role === 'worker' && styles.roleButtonTextActive
                    ]}>
                      Join as Worker
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {step === 2 && role === 'worker' && (
              <>
                {/* Category Selection */}
                <Text style={styles.inputLabel}>Category</Text>
                <View style={styles.categoryContainer}>
                  <TouchableOpacity 
                    style={[styles.catBtn, category === 'baby_sitter' && styles.catBtnActive]}
                    onPress={() => setCategory('baby_sitter')}
                  >
                    <Text style={[styles.catText, category === 'baby_sitter' && styles.catTextActive]}>Baby Sitter</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.catBtn, category === 'domestic_helper' && styles.catBtnActive]}
                    onPress={() => setCategory('domestic_helper')}
                  >
                    <Text style={[styles.catText, category === 'domestic_helper' && styles.catTextActive]}>Domestic Helper</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.catBtn, category === 'other' && styles.catBtnActive]}
                    onPress={() => setCategory('other')}
                  >
                    <Text style={[styles.catText, category === 'other' && styles.catTextActive]}>Other Care</Text>
                  </TouchableOpacity>
                </View>

                {/* Experiences */}
                <Text style={styles.inputLabel}>Experiences / Qualifications</Text>
                <View style={[styles.inputContainer, { height: 120, alignItems: 'flex-start', paddingTop: 10 }]}>
                  <TextInput
                    style={[styles.input, { textAlignVertical: 'top' }]}
                    placeholder="Describe your qualifications, skills, and years of experience..."
                    placeholderTextColor="#A0A0A0"
                    multiline
                    numberOfLines={4}
                    value={experiences}
                    onChangeText={setExperiences}
                  />
                </View>
              </>
            )}

            {step === 3 && role === 'worker' && (
              <>
                {/* Profile Photo Upload */}
                <Text style={styles.inputLabel}>Profile Photo</Text>
                <View style={styles.uploadCard}>
                  <TouchableOpacity onPress={pickProfileImage} style={styles.avatarPicker}>
                    {profileImage ? (
                      <Image source={{ uri: profileImage }} style={styles.avatarPreview} />
                    ) : (
                      <Text style={styles.pickerIcon}>👤</Text>
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity onPress={pickProfileImage} style={styles.pickerButton}>
                    <Text style={styles.pickerButtonText}>Choose Photo</Text>
                  </TouchableOpacity>
                </View>

                {/* Verification Documents */}
                <Text style={styles.inputLabel}>Verification Details (ID, Police Report, Certs)</Text>
                <TouchableOpacity style={styles.uploadBox} onPress={pickVerificationImages}>
                  <Text style={styles.uploadBoxIcon}>📄</Text>
                  <Text style={styles.uploadBoxText}>Click to upload documents</Text>
                  <Text style={styles.uploadBoxSubtitle}>
                    {verificationImages.length > 0 
                      ? `${verificationImages.length} file(s) selected` 
                      : 'Support PNG, JPG (Max 5)'}
                  </Text>
                </TouchableOpacity>
              </>
            )}

            {/* Navigation Buttons */}
            <View style={styles.btnRow}>
              {step > 1 && (
                <TouchableOpacity style={styles.backBtn} onPress={handleBackStep}>
                  <Text style={styles.backBtnText}>Back</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity 
                style={[
                  styles.primaryBtn, 
                  loading && { opacity: 0.7 },
                  step > 1 ? { flex: 0.65 } : { width: '100%' }
                ]} 
                onPress={
                  (role === 'customer' && step === 1) || (role === 'worker' && step === 3)
                    ? handleRegister
                    : handleNextStep
                }
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.primaryBtnText}>
                    {(role === 'customer' && step === 1) || (role === 'worker' && step === 3)
                      ? 'Register'
                      : 'Next Step'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Footer */}
            {step === 1 && (
              <View style={styles.footerContainer}>
                <Text style={styles.footerText}>Already have an account? </Text>
                <TouchableOpacity onPress={() => router.push('/login')}>
                  <Text style={styles.registerLink}>Login</Text>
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
  mainContainer: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  cardContainer: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FAFAFA',
    paddingBottom: 40,
  },
  imageWrapper: {
    width: '100%',
    height: 160, 
    borderBottomLeftRadius: 80, 
    overflow: 'hidden',
    backgroundColor: '#EFEFEF',
  },
  topImage: {
    width: '100%',
    height: '100%',
  },
  headerContainer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
    paddingHorizontal: 20,
  },
  appNameText: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#B85C38',
    marginBottom: 4,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333333',
    textTransform: 'lowercase',
  },
  welcomeSubtitle: {
    fontSize: 13,
    color: '#666666',
    marginTop: 4,
    textAlign: 'center',
  },
  stepIndicatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },
  stepDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#E0E0E0',
  },
  stepDotActive: {
    backgroundColor: '#B85C38',
  },
  stepLine: {
    width: 40,
    height: 3,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 5,
  },
  stepLineActive: {
    backgroundColor: '#B85C38',
  },
  formContainer: {
    paddingHorizontal: 25,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 6,
    marginTop: 10,
  },
  inputContainer: {
    width: '100%',
    height: 48,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingHorizontal: 15,
    justifyContent: 'center',
    marginBottom: 5,
  },
  input: {
    width: '100%',
    height: '100%',
    fontSize: 14,
    color: '#333',
  },
  roleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 15,
  },
  roleButton: {
    flex: 0.48,
    height: 46,
    borderWidth: 1.5,
    borderColor: '#B85C38',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
  roleButtonActive: {
    backgroundColor: '#B85C38',
  },
  roleButtonText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#B85C38',
  },
  roleButtonTextActive: {
    color: '#FFF',
  },
  categoryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    marginTop: 5,
  },
  catBtn: {
    flex: 0.31,
    height: 40,
    borderWidth: 1,
    borderColor: '#B85C38',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  catBtnActive: {
    backgroundColor: '#B85C38',
  },
  catText: {
    fontSize: 11,
    color: '#B85C38',
    fontWeight: '600',
  },
  catTextActive: {
    color: '#FFF',
  },
  uploadCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 12,
    marginTop: 5,
  },
  avatarPicker: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#EFEFEF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#B85C38',
  },
  avatarPreview: {
    width: '100%',
    height: '100%',
  },
  pickerIcon: {
    fontSize: 24,
  },
  pickerButton: {
    marginLeft: 15,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#B85C38',
  },
  pickerButtonText: {
    color: '#B85C38',
    fontWeight: '600',
    fontSize: 13,
  },
  uploadBox: {
    width: '100%',
    height: 120,
    backgroundColor: '#FFF',
    borderStyle: 'dashed',
    borderWidth: 2,
    borderColor: '#B85C38',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 5,
    padding: 10,
  },
  uploadBoxIcon: {
    fontSize: 28,
    marginBottom: 5,
  },
  uploadBoxText: {
    color: '#B85C38',
    fontWeight: '600',
    fontSize: 13,
  },
  uploadBoxSubtitle: {
    color: '#888',
    fontSize: 11,
    marginTop: 4,
  },
  btnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 25,
  },
  backBtn: {
    flex: 0.3,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#B85C38',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtnText: {
    color: '#B85C38',
    fontSize: 15,
    fontWeight: 'bold',
  },
  primaryBtn: {
    backgroundColor: '#B85C38',
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  footerText: {
    color: '#666',
    fontSize: 13,
  },
  registerLink: {
    color: '#B85C38',
    fontWeight: 'bold',
    fontSize: 13,
  },
});